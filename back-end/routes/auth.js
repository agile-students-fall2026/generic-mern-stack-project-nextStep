import bcrypt from "bcryptjs";
import express from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../db-models/User.js";

const router = express.Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernamePattern = /^[a-zA-Z0-9_]{3,30}$/;
const getJwtSecret = () => process.env.JWT_SECRET ?? "development-only-secret-change-before-deploy";
const isDuplicateKeyError = (error) => error?.code === 11000;

router.post("/signup", async (req, res) => {
  const { name, username, email, password, age } = req.body ?? {};
  const normalizedName = typeof name === "string" ? name.trim() : "";
  const normalizedUsername = typeof username === "string" ? username.trim().toLowerCase() : "";
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const parsedAge = Number(age);

  if (
    !normalizedName ||
    normalizedName.length > 80 ||
    !usernamePattern.test(normalizedUsername) ||
    !emailPattern.test(normalizedEmail) ||
    normalizedEmail.length > 254 ||
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password, "utf8") > 72 ||
    (typeof age !== "number" && (typeof age !== "string" || !age.trim())) ||
    !Number.isInteger(parsedAge) ||
    parsedAge < 0 ||
    parsedAge > 130
  ) {
    return res.status(400).json({ message: "Please provide valid account details." });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  let account;
  try {
    // Save the account after validating the details and hashing the password.
    account = await User.create({
      name: normalizedName,
      username: normalizedUsername,
      email: normalizedEmail,
      passwordHash,
      age: parsedAge,
      roles: ["user"],
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      // A duplicate username or email is rejected by MongoDB's unique index.
      return res.status(409).json({ message: "Username or email is already in use." });
    }
    throw error;
  }

  const account = {
    id: randomUUID(),
    name: normalizedName,
    username: normalizedUsername,
    email: normalizedEmail,
    passwordHash,
    age: parsedAge,
    roles: ["user"],
    //adding accessibilities track
    accessibility: {
      sizeIndex: 1,
      darkMode: false,
      lowContrast: false,
    }
  };
  users.set(account.id, account);

  return res.status(201).json({
    message: "Account created successfully.",
    user: {
      id: account.id,
      name: account.name,
      username: account.username,
      email: account.email,
    },
  });
});

router.post("/login", async (req, res) => {
  const { user: identifier, pwd: password } = req.body ?? {};
  if (
    typeof identifier !== "string" ||
    !identifier.trim() ||
    typeof password !== "string" ||
    !password ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    return res.status(400).json({ message: "Username/email and password are required." });
  }

  const normalizedIdentifier = identifier.trim().toLowerCase();
  // Ask for the hidden password hash only when checking a sign-in.
  const account = await User.findOne({
    $or: [{ username: normalizedIdentifier }, { email: normalizedIdentifier }],
  }).select("+passwordHash");

  if (!account || !(await bcrypt.compare(password, account.passwordHash))) {
    return res.status(401).json({ message: "Invalid username/email or password." });
  }

  const accessToken = jwt.sign(
    { sub: account.id, roles: account.roles },
    getJwtSecret(),
    { expiresIn: "1h" },
  );
  return res.json({
    accessToken,
    tokenType: "Bearer",
    expiresIn: 3600,
    roles: account.roles,
    user: {
      id: account.id,
      name: account.name,
      username: account.username,
      email: account.email,
    },
  });
});

router.get("/me", async (req, res) => {
  const authorization = (req.get("authorization") ?? "").match(/^Bearer ([^\s]+)$/i);
  if (!authorization) {
    return res.status(401).json({ message: "A bearer token is required." });
  }

  let tokenPayload;
  try {
    tokenPayload = jwt.verify(authorization[1], getJwtSecret());
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ message: "The access token is invalid or expired." });
    }
    throw error;
  }

  const subject =
    tokenPayload && typeof tokenPayload === "object" && typeof tokenPayload.sub === "string"
      ? tokenPayload.sub
      : null;
  const account = subject && mongoose.isObjectIdOrHexString(subject)
    ? await User.findById(subject)
    : null;
  if (!account) {
    return res.status(401).json({ message: "The account for this token no longer exists." });
  }

  return res.json({
    user: {
      id: account.id,
      name: account.name,
      username: account.username,
      email: account.email,
    },
    roles: account.roles,
  });
});

// These helpers let profile routes use the saved MongoDB account.
export function getAccountById(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return null;
  }
  return User.findById(id);
}

export async function updateAccountById(id, changes) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return null;
  }
  try {
    return await User.findByIdAndUpdate(id, changes, { new: true, runValidators: true });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return false;
    }
    throw error;
  }
}

export async function deleteAccountById(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return false;
  }
  const account = await User.findByIdAndDelete(id);
  return Boolean(account);
}

export default router;

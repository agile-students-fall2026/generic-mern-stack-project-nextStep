import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "./db-models/User.js";

const getJwtSecret = () => process.env.JWT_SECRET ?? "development-only-secret-change-before-deploy";

export async function getAuthenticatedAccount(req) {
  const authorization = (req.get("authorization") ?? "").match(/^Bearer ([^\s]+)$/i);
  if (!authorization) {
    return null;
  }

  try {
    const payload = jwt.verify(authorization[1], getJwtSecret());
    if (
      !payload ||
      typeof payload !== "object" ||
      typeof payload.sub !== "string" ||
      !mongoose.isObjectIdOrHexString(payload.sub)
    ) {
      return null;
    }

    return await User.findById(payload.sub).select("roles");
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return null;
    }
    throw error;
  }
}

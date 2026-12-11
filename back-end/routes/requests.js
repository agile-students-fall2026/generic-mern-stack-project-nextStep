import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import Request from '../db-models/Request.js';
import Task from '../db-models/Task.js';
import User from '../db-models/User.js';

const router = express.Router();

// Same secret auth.js uses to sign tokens.
const getJwtSecret = () => process.env.JWT_SECRET ?? 'development-only-secret-change-before-deploy';
// Reads token and returns user's id
function getUserId(req) {
  const authorization = (req.get("authorization") ?? "").match(/^Bearer ([^\s]+)$/i);
  if (!authorization) {
    return null;
  }

  try {
    const payload = jwt.verify(authorization[1], getJwtSecret());
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return null;
    }
    throw error;
  }
}

// Read the current database role so removing admin access takes effect immediately.
async function getAdminUserId(req) {
  const authorization = (req.get("authorization") ?? "").match(/^Bearer ([^\s]+)$/i);
  if (!authorization) {
    return { error: "unauthorized" };
  }

  try {
    const payload = jwt.verify(authorization[1], getJwtSecret());
    if (
      !payload ||
      typeof payload !== "object" ||
      typeof payload.sub !== "string"
    ) {
      return { error: "unauthorized" };
    }
    if (!mongoose.isObjectIdOrHexString(payload.sub)) {
      return { error: "forbidden" };
    }
    const account = await User.findById(payload.sub).select("roles");
    if (!account?.roles?.includes("admin")) {
      return { error: "forbidden" };
    }
    return { userId: payload.sub };
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return { error: "unauthorized" };
    }
    throw error;
  }
}

// Validate admin-submitted guide content on the server, not just in the form.
function isValidGuide(body) {
  if (
    typeof body?.title !== "string" ||
    !body.title.trim() ||
    body.title.trim().length > 120 ||
    typeof body.url !== "string" ||
    body.url.length > 2048 ||
    !Array.isArray(body.steps) ||
    body.steps.length === 0 ||
    body.steps.length > 50
  ) {
    return false;
  }

  try {
    const url = new URL(body.url);
    if (!["http:", "https:"].includes(url.protocol)) {
      return false;
    }
  } catch {
    return false;
  }

  const isOptionalHttpUrl = (value) => {
    if (value === undefined || value === "") {
      return true;
    }
    if (typeof value !== "string" || value.length > 2048) {
      return false;
    }
    try {
      return ["http:", "https:"].includes(new URL(value).protocol);
    } catch {
      return false;
    }
  };

  return body.steps.every(
    (step) =>
      typeof step?.text === "string" &&
      step.text.trim().length > 0 &&
      step.text.trim().length <= 1000 &&
      isOptionalHttpUrl(step.image) &&
      isOptionalHttpUrl(step.link),
  );
}

function toResponse(request) {
  // Keep the API's id field instead of exposing MongoDB's _id field.
  return {
    id: request._id.toString(),
    userId: request.userId,
    text: request.text,
    date: request.date.toLocaleDateString(),
    status: request.status,
    taskId: request.taskId ?? null,
  };
}

// GET /api/requests/admin: admins can review all submitted requests.
router.get("/admin", async (req, res) => {
  const auth = await getAdminUserId(req);
  if (auth.error === "unauthorized") {
    return res.status(401).json({ message: "Please log in first." });
  }
  if (auth.error === "forbidden") {
    return res.status(403).json({ message: "Admin access is required." });
  }

  const requests = await Request.find().sort({ createdAt: -1 });
  return res.json(requests.map(toResponse));
});

// POST /api/requests/:requestId/answer publishes a guide and completes its request.
router.post("/:requestId/answer", async (req, res) => {
  const auth = await getAdminUserId(req);
  if (auth.error === "unauthorized") {
    return res.status(401).json({ message: "Please log in first." });
  }
  if (auth.error === "forbidden") {
    return res.status(403).json({ message: "Admin access is required." });
  }
  if (!mongoose.isObjectIdOrHexString(req.params.requestId)) {
    return res.status(404).json({ message: "Request not found." });
  }
  if (!isValidGuide(req.body)) {
    return res.status(400).json({
      message: "Provide a title, an HTTP(S) URL, and between 1 and 50 valid steps.",
    });
  }

  const request = await Request.findById(req.params.requestId);
  if (!request) {
    return res.status(404).json({ message: "Request not found." });
  }
  if (request.status !== "Pending" || request.taskId) {
    return res.status(409).json({ message: "This request has already been answered." });
  }

  const slug = req.body.title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
  const taskId = `${slug || "guide"}-${request._id.toString()}`;
  let task;
  try {
    // Include the request ID so guide IDs stay unique even when titles match.
    task = await Task.create({
      taskId,
      title: req.body.title.trim(),
      url: req.body.url.trim(),
      requestedBy: request.userId,
      steps: req.body.steps.map((step) => ({
        text: step.text.trim(),
        image: step.image?.trim() ?? "",
        link: step.link?.trim() ?? "",
      })),
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "This request has already been answered." });
    }
    throw error;
  }

  let updatedRequest;
  try {
    // Only one admin can answer a pending request; discard the guide if it was claimed.
    updatedRequest = await Request.findOneAndUpdate(
      { _id: request._id, status: "Pending", taskId: null },
      { status: "Completed", taskId },
      { returnDocument: "after", runValidators: true },
    );
  } catch (error) {
    await task.deleteOne();
    throw error;
  }
  if (!updatedRequest) {
    await task.deleteOne();
    return res.status(409).json({ message: "This request has already been answered." });
  }

  return res.status(201).json({
    request: toResponse(updatedRequest),
    task: { taskId: task.taskId, title: task.title },
  });
});

// GET /api/requests: only the logged-in user's requests.
router.get("/", async (req, res) => {
  const userId = getUserId(req);
  if (!userId) {
    return res.status(401).json({ message: "Please log in first." });
  }

  const myRequests = await Request.find({ userId }).sort({ createdAt: -1 });
  return res.json(myRequests.map(toResponse));
});

// POST /api/requests: save a new request for the logged-in user.
router.post("/", async (req, res) => {
  const userId = getUserId(req);
  if (!userId) {
    return res.status(401).json({ message: "Please log in first." });
  }

  const text = req.body?.text;
  if (typeof text !== "string" || text.trim() === "") {
    return res.status(400).json({ message: "Request text is required." });
  }

  // Save the request with the authenticated user's ID.
  const newRequest = await Request.create({
    userId,
    text: text.trim(),
  });

  return res.status(201).json(toResponse(newRequest));
});

export default router;
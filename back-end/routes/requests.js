import express from 'express';
import jwt from 'jsonwebtoken';
import Request from '../db-models/Request.js';

const router = express.Router();

// Same secret auth.js uses to sign tokens.
const jwtSecret = process.env.JWT_SECRET ?? 'development-only-secret-change-before-deploy';

// Every request is stored in this variable. 
const requests = []

// Reads token and returns user's id
function getUserId(req){
  const header = req.get("authorization") ?? "";
  const token = header.replace("Bearer ", "");
    try{
        const payload = jwt.verify(token, jwtSecret);
        return payload.sub;
      }catch (err){
        return null;
    }
    return payload.sub;
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return null;
    }
    throw error;
  }
}

function toResponse(request) {
  // Keep the API's id field instead of exposing MongoDB's _id field.
  return {
    id: request._id.toString(),
    userId: request.userId,
    text: request.text,
    date: request.date.toLocaleDateString(),
    status: request.status,
  };
}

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
import mongoose from "mongoose";
import Request from "./db-models/Request.js";
import User from "./db-models/User.js";
import Task from './db-models/Task.js'

export async function connectToDatabase(uri = process.env.DSN) {
  if (!uri) {
    throw new Error("DSN must be set to a MongoDB connection string.");
  }

  await mongoose.connect(uri);
  // Build indexes before serving requests so unique fields are enforced.
  await Promise.all([User.init(), Request.init(), Task.init()]);
}

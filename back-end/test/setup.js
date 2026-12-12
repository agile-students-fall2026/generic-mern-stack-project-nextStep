import "dotenv/config";
import mongoose from "mongoose";
import { connectToDatabase } from "../db.mjs";

// Runs once before all test files and once after all of them,
// so every test file shares one connection to the test database.
export const mochaHooks = {
  async beforeAll() {
    if (!process.env.TEST_DSN) {
      throw new Error("TEST_DSN must point to a dedicated test database.");
    }
    await connectToDatabase(process.env.TEST_DSN);
  },
  async afterAll() {
    await mongoose.disconnect();
  },
};
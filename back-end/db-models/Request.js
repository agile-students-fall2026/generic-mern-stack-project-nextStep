import mongoose from "mongoose";

// This schema stores each user's request and its current status.
const requestSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      default: "Pending",
    },
    // Connects a completed request to the guide created in response.
    taskId: {
      type: String,
      default: null,
    },
  },
  { timestamps: true },
);

export default mongoose.model("Request", requestSchema);

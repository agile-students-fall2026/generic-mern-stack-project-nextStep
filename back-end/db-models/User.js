import mongoose from "mongoose";

// This schema stores account details in MongoDB.
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    username: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      // MongoDB prevents two accounts from sharing this username.
      unique: true,
      match: /^[a-zA-Z0-9_]{3,30}$/,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      // MongoDB prevents two accounts from sharing this email.
      unique: true,
      maxlength: 254,
    },
    passwordHash: {
      type: String,
      required: true,
      // Hide the hash in normal queries unless sign-in needs it.
      select: false,
    },
    age: {
      type: Number,
      required: true,
      min: 0,
      max: 130,
    },
    roles: {
      type: [String],
      default: ["user"],
    },
  },
  { timestamps: true },
);

export default mongoose.model("User", userSchema);

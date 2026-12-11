import { expect } from "chai";
import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import app from "../server.js";
import { connectToDatabase } from "../db.mjs";
import Request from "../db-models/Request.js";
import Task from "../db-models/Task.js";
import User from "../db-models/User.js";

describe("Private requested guides", function () {
  let server;
  let baseUrl;
  let owner;
  let otherUser;
  let admin;
  let request;
  let publicTask;
  let privateTaskId;
  const secret = process.env.JWT_SECRET ?? "development-only-secret-change-before-deploy";
  const tokens = {};

  function authHeaders(token) {
    return { Authorization: `Bearer ${token}` };
  }

  before(async function () {
    if (!process.env.TEST_DSN) {
      throw new Error("TEST_DSN must point to a dedicated test database.");
    }
    await connectToDatabase(process.env.TEST_DSN);

    const suffix = randomUUID().replaceAll("-", "").slice(0, 12);
    [owner, otherUser, admin] = await User.create([
      {
        name: "Guide Owner",
        username: `owner_${suffix}`,
        email: `owner_${suffix}@example.com`,
        passwordHash: "test-hash",
        age: 30,
      },
      {
        name: "Other User",
        username: `other_${suffix}`,
        email: `other_${suffix}@example.com`,
        passwordHash: "test-hash",
        age: 30,
      },
      {
        name: "Guide Admin",
        username: `admin_${suffix}`,
        email: `admin_${suffix}@example.com`,
        passwordHash: "test-hash",
        age: 30,
        roles: ["user", "admin"],
      },
    ]);

    tokens.owner = jwt.sign({ sub: owner.id }, secret);
    tokens.other = jwt.sign({ sub: otherUser.id }, secret);
    tokens.admin = jwt.sign({ sub: admin.id }, secret);
    publicTask = await Task.create({
      taskId: `public-${suffix}`,
      title: "Public guide",
      url: "https://example.com",
      requestedBy: "general",
      steps: [{ text: "Public step" }],
    });
    request = await Request.create({
      userId: owner.id,
      text: "How do I use this private guide?",
    });

    server = app.listen(0);
    await new Promise((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });
    baseUrl = `http://127.0.0.1:${server.address().port}/api`;
  });

  after(async function () {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }
    if (mongoose.connection.readyState === 1) {
      if (request) await Request.deleteOne({ _id: request._id });
      if (owner && otherUser && admin) {
        await Task.deleteMany({ requestedBy: { $in: [owner.id, otherUser.id] } });
        await Task.deleteOne({ taskId: publicTask.taskId });
        await User.deleteMany({ _id: { $in: [owner._id, otherUser._id, admin._id] } });
      }
      await mongoose.disconnect();
    }
  });

  it("publishes an admin answer as a guide owned by the requester", async function () {
    const response = await fetch(`${baseUrl}/requests/${request.id}/answer`, {
      method: "POST",
      headers: {
        ...authHeaders(tokens.admin),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: "Private answer",
        url: "https://example.com/help",
        steps: [{
          text: "Follow this private step.",
          image: "https://example.com/guide-step.png",
          link: "https://example.com/reference",
        }],
      }),
    });
    const data = await response.json();

    expect(response.status).to.equal(201);
    expect(data.request.status).to.equal("Completed");
    expect(data.request.taskId).to.equal(data.task.taskId);
    privateTaskId = data.task.taskId;
    const savedTask = await Task.findOne({ taskId: data.task.taskId });
    expect(savedTask.requestedBy).to.equal(owner.id);
    expect(savedTask.steps[0].image).to.equal("https://example.com/guide-step.png");
    expect(savedTask.steps[0].link).to.equal("https://example.com/reference");

    const guideResponse = await fetch(`${baseUrl}/tasks/${data.task.taskId}`, {
      headers: authHeaders(tokens.owner),
    });
    const guide = await guideResponse.json();
    expect(guide.steps[0].image).to.equal("https://example.com/guide-step.png");
    expect(guide.steps[0].link).to.equal("https://example.com/reference");
  });

  it("lists a private guide to its requester but not another user", async function () {
    const ownerList = await fetch(`${baseUrl}/tasks`, {
      headers: authHeaders(tokens.owner),
    });
    const otherList = await fetch(`${baseUrl}/tasks`, {
      headers: authHeaders(tokens.other),
    });
    const ownerTasks = await ownerList.json();
    const otherTasks = await otherList.json();

    expect(ownerTasks.map((task) => task.id)).to.include(privateTaskId);
    expect(otherTasks.map((task) => task.id)).not.to.include(privateTaskId);
    expect(ownerTasks.map((task) => task.id)).to.include(publicTask.taskId);
    expect(otherTasks.map((task) => task.id)).to.include(publicTask.taskId);
  });

  it("allows only the requester or an admin to open the private guide", async function () {
    const ownerResponse = await fetch(`${baseUrl}/tasks/${privateTaskId}`, {
      headers: authHeaders(tokens.owner),
    });
    const otherResponse = await fetch(`${baseUrl}/tasks/${privateTaskId}`, {
      headers: authHeaders(tokens.other),
    });
    const adminResponse = await fetch(`${baseUrl}/tasks/${privateTaskId}`, {
      headers: authHeaders(tokens.admin),
    });

    expect(ownerResponse.status).to.equal(200);
    expect(otherResponse.status).to.equal(404);
    expect(adminResponse.status).to.equal(200);
  });

  it("lets admins list every private guide", async function () {
    const response = await fetch(`${baseUrl}/tasks`, {
      headers: authHeaders(tokens.admin),
    });
    const tasks = await response.json();
    expect(response.status).to.equal(200);
    expect(tasks.map((task) => task.id)).to.include(privateTaskId);
  });
});

import { expect } from "chai";
import jwt from "jsonwebtoken";
import app from "../server.js";

describe("Admin requests API", function () {
  let server;
  let baseUrl;
  const secret = process.env.JWT_SECRET ?? "development-only-secret-change-before-deploy";
  const userToken = jwt.sign({ sub: "regular-user", roles: ["user"] }, secret);

  before(async function () {
    server = app.listen(0);
    await new Promise((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });
    baseUrl = `http://127.0.0.1:${server.address().port}/api/requests`;
  });

  after(async function () {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }
  });

  it("requires authentication to list all requests", async function () {
    const response = await fetch(`${baseUrl}/admin`);
    expect(response.status).to.equal(401);
  });

  it("rejects regular users from the admin request list", async function () {
    const response = await fetch(`${baseUrl}/admin`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    expect(response.status).to.equal(403);
  });

  it("requires an admin role before accepting guide submissions", async function () {
    const response = await fetch(`${baseUrl}/507f1f77bcf86cd799439011/answer`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify({}),
    });
    expect(response.status).to.equal(403);
  });
});

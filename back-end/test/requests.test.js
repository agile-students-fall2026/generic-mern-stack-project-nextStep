import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import app from "../server.js";

describe("requests API", function () {
  let server;
  let baseUrl;
  const jwtSecret = process.env.JWT_SECRET ?? "development-only-secret-change-before-deploy";
  const token = jwt.sign({ sub: "requests-test-user" }, jwtSecret);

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

  it("rejects request text that is not a string", async function () {
    const response = await fetch(baseUrl, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ text: 123 }),
    });

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { message: "Request text is required." });
  });
});

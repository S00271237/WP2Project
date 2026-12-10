import request from "supertest"
import {app} from "../../src/app"

describe("GET /auth/me", () => {
  it("returns 401 without a token", async () => {
    const response = await request(app).get("/api/v1/auth/me");
    expect(response.status).toBe(401);
  });
});
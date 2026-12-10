import request from "supertest"
import {app} from "../../src/app"

describe("GET /anglers", () => {
  it("returns 401 without a token", async () => {
    const response = await request(app).get("/api/v1/anglers");
    expect(response.status).toBe(401);
  });
});
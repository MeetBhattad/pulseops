const os = require("os");
jest.setTimeout(120000);

const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

let app;
let mongoServer;
let token;
let secondUserToken;

const registerUser = async (name, email) => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name,
      email,
      password: "TestPassword123!"
    });

  if (response.status !== 201 || !response.body.token) {
    throw new Error(
      `Registration failed: ${response.status} ${JSON.stringify(response.body)}`
    );
  }

  return response.body.token;
};

beforeAll(async () => {
  process.env.JWT_SECRET = "pulseops_test_secret";
  process.env.CLIENT_URL = "http://localhost:5173";

  mongoServer = await MongoMemoryServer.create();

  await mongoose.connect(mongoServer.getUri(), {
  runtimeAdapters: {
    os: os
  }
});

  app = require("../app");

  token = await registerUser("Test User", "test@example.com");

  secondUserToken = await registerUser(
    "Second User",
    "second@example.com"
  );
}, 120000);

afterEach(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.collection("incidents").deleteMany({});
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.disconnect();
  }

  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe("PulseOps API", () => {
  test("should return API health status", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  test("should reject incident requests without authentication", async () => {
    const response = await request(app).get("/api/incidents");

    expect(response.status).toBe(401);
  });

  test("should create an incident", async () => {
    const response = await request(app)
      .post("/api/incidents")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Payment API failure",
        description: "Payment requests are returning errors",
        severity: "Critical",
        service: "Payment API",
        assignedTo: "Test User"
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.title).toBe("Payment API failure");
    expect(response.body.data.owner).toBeDefined();
  });

  test("should retrieve incidents belonging to the logged-in user", async () => {
    await request(app)
      .post("/api/incidents")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Database issue",
        description: "Database connection failure",
        severity: "High",
        service: "Database"
      });

    const response = await request(app)
      .get("/api/incidents")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.total).toBe(1);
    expect(response.body.data[0].title).toBe("Database issue");
  });

  test("should support incident search", async () => {
    await request(app)
      .post("/api/incidents")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Payment service outage",
        description: "Payment processing is unavailable",
        severity: "Critical",
        service: "Payment API"
      });

    const response = await request(app)
      .get("/api/incidents")
      .query({ search: "Payment" })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.total).toBe(1);
  });

  test("should update an incident", async () => {
    const created = await request(app)
      .post("/api/incidents")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Update test",
        description: "Testing incident updates",
        severity: "Medium",
        service: "Test Service"
      });

    const id = created.body.data._id;

    const response = await request(app)
      .put(`/api/incidents/${id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "Resolved" });

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe("Resolved");
  });

  test("should prevent another user from accessing an incident", async () => {
    const created = await request(app)
      .post("/api/incidents")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Private incident",
        description: "Belongs to the first user",
        severity: "High",
        service: "Private Service"
      });

    const id = created.body.data._id;

    const response = await request(app)
      .get(`/api/incidents/${id}`)
      .set("Authorization", `Bearer ${secondUserToken}`);

    expect(response.status).toBe(404);
  });

  test("should return dashboard statistics for the logged-in user", async () => {
    await request(app)
      .post("/api/incidents")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Statistics test",
        description: "Testing dashboard statistics",
        severity: "Critical",
        service: "Test Service"
      });

    const response = await request(app)
      .get("/api/incidents/stats")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data.total).toBe(1);
    expect(response.body.data.critical).toBe(1);
  });

  test("should delete an incident", async () => {
    const created = await request(app)
      .post("/api/incidents")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Delete test",
        description: "Testing deletion",
        severity: "Low",
        service: "Test Service"
      });

    const id = created.body.data._id;

    const response = await request(app)
      .delete(`/api/incidents/${id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });
});

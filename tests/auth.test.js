const request = require("supertest");
const express = require("express");
const authRouter = require("../routes/auth");
const User = require("../models/user");
const bcrypt = require("bcrypt");

jest.mock("../models/user");
jest.mock("bcrypt");

const app = express();
app.use(express.json());
app.use("/auth", authRouter);

process.env.SECRET_KEY = "bonney_thushan";

describe("POST /auth", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("Admin login", async () => {
    User.findOne.mockResolvedValue({
      email: "thushan@gmail.com",
      password: "thushan",
      isAdmin: true
    });

    bcrypt.compare.mockResolvedValue(true);

    const res = await request(app).post("/auth").send({
      email: "thushan@gmail.com",
      password: "thushan"
    });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
  });

  it("Non-admin login", async () => {
    User.findOne.mockResolvedValue({
      email: "boney@gmail.com",
      password: "boney",
      isAdmin: false
    });

    bcrypt.compare.mockResolvedValue(true);

    const res = await request(app).post("/auth").send({
      email: "boney@gmail.com",
      password: "boney"
    });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
  });

  it("Invalid password", async () => {
    User.findOne.mockResolvedValue({
      email: "thushan@gmail.com",
      password: "thushan",
      isAdmin: true
    });

    bcrypt.compare.mockResolvedValue(false);

    const res = await request(app).post("/auth").send({
      email: "thushan@gmail.com",
      password: "thush"
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Invalid credentials");
  });

  it("Unknown email", async () => {
    User.findOne.mockResolvedValue(null);

    const res = await request(app).post("/auth").send({
      email: "thushan2@gmail.com",
      password: "thushan"
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("User account not found");
  });

  it("Server/database error", async () => {
    User.findOne.mockRejectedValue(new Error("Database Error"));

    const res = await request(app).post("/auth").send({
      email: "thushan@error.com",
      password: "error"
    });

    expect(res.status).toBe(500);
    expect(res.body.error).toBe("Database Error");
  });
});
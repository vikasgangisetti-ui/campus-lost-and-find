
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import itemsRouter from "./items.js";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Items API
app.use("/api/items", itemsRouter);

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Campus Lost and Found Portal!"
  });
});

// Health check route
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Server is working properly"
  });
});

// Use hosting platform port or local port
const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});


import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import itemsRouter from "./items.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/items", itemsRouter);

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Campus Lost and Found Portal!"
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Server is working properly"
  });
});

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

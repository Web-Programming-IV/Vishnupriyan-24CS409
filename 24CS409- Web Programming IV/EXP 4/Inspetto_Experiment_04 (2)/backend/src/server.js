import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { createServer } from "http";
import { Server } from "socket.io";
import authRoutes from "./routes/auth.js";
import taskRoutes from "./routes/tasks.js";
import reportRoutes from "./routes/reports.js";

const app = express();
const server = createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" } });
app.set("io", io);
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => res.json({ status: "ok", application: "Inspetto API" }));
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/reports", reportRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.name === "ValidationError") return res.status(400).json({ message: err.message });
  if (err.code === 11000) return res.status(409).json({ message: "A record with this value already exists." });
  res.status(500).json({ message: "Server error. Please try again." });
});

const port = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/inspetto")
  .then(() => server.listen(port, () => console.log(`Inspetto API listening on ${port}`)))
  .catch((err) => { console.error("MongoDB connection failed:", err.message); process.exit(1); });

io.on("connection", (socket) => {
  console.log("Realtime client connected:", socket.id);
  socket.on("disconnect", () => console.log("Realtime client disconnected:", socket.id));
});

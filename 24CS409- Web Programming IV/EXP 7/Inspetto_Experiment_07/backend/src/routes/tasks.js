import { Router } from "express";
import Task from "../models/Task.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = Router();
router.use(protect);

router.get("/", async (req, res, next) => {
  try {
    const filter = req.user.role === "officer" ? { assignedTo: req.user._id } : {};
    const tasks = await Task.find(filter).populate("assignedTo", "name email").sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) { next(err); }
});

router.post("/", allowRoles("hod"), async (req, res, next) => {
  try {
    const { title, description, location, deadline, priority, assignedTo } = req.body;
    if (!title?.trim() || !location?.trim()) return res.status(400).json({ message: "Task title and location are required." });
    const task = await Task.create({ title, description, location, deadline: deadline || undefined, priority, assignedTo: assignedTo || undefined });
    req.app.get("io").emit("task:created", task);
    res.status(201).json(task);
  } catch (err) { next(err); }
});

router.patch("/:id/status", async (req, res, next) => {
  try {
    const allowed = ["Accepted", "In Progress", "Completed"];
    if (req.user.role !== "officer" || !allowed.includes(req.body.status)) return res.status(403).json({ message: "Invalid status update." });
    const task = await Task.findOneAndUpdate({ _id: req.params.id, assignedTo: req.user._id }, { status: req.body.status }, { new: true });
    if (!task) return res.status(404).json({ message: "Task not found." });
    req.app.get("io").emit("task:updated", task);
    res.json(task);
  } catch (err) { next(err); }
});
export default router;

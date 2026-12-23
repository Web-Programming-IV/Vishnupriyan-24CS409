import { Router } from "express";
import Report from "../models/Report.js";
import Task from "../models/Task.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = Router();
router.use(protect);

router.get("/", async (req, res, next) => {
  try {
    const filter = req.user.role === "officer" ? { officer: req.user._id } : {};
    res.json(await Report.find(filter).populate("task", "title location").populate("officer", "name").sort({ createdAt: -1 }));
  } catch (err) { next(err); }
});

router.post("/", allowRoles("officer"), async (req, res, next) => {
  try {
    const { task, findings, recommendations, latitude, longitude, photoUrl } = req.body;
    const assignedTask = await Task.findOne({ _id: task, assignedTo: req.user._id });
    if (!assignedTask) return res.status(404).json({ message: "Assigned task not found." });
    if (!findings?.trim() || findings.trim().length < 10) return res.status(400).json({ message: "Findings must contain at least 10 characters." });
    const report = await Report.create({ task, officer: req.user._id, findings, recommendations, latitude, longitude, photoUrl });
    assignedTask.status = "Pending Approval";
    await assignedTask.save();
    req.app.get("io").emit("report:submitted", report);
    res.status(201).json(report);
  } catch (err) { next(err); }
});

router.patch("/:id/review", allowRoles("hod"), async (req, res, next) => {
  try {
    const { status, hodRemarks = "" } = req.body;
    if (!["Approved", "Rejected"].includes(status)) return res.status(400).json({ message: "Status must be Approved or Rejected." });
    const report = await Report.findByIdAndUpdate(req.params.id, { status, hodRemarks }, { new: true }).populate("task");
    if (!report) return res.status(404).json({ message: "Report not found." });
    await Task.findByIdAndUpdate(report.task._id, { status });
    req.app.get("io").emit("report:reviewed", report);
    res.json(report);
  } catch (err) { next(err); }
});
export default router;

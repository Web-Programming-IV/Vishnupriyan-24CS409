import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  location: { type: String, required: true },
  deadline: { type: Date },
  priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  status: {
    type: String,
    enum: ["Assigned", "Accepted", "In Progress", "Completed", "Submitted", "Pending Approval", "Approved", "Rejected"],
    default: "Assigned"
  }
}, { timestamps: true });

export default mongoose.model("Task", taskSchema);

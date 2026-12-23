import mongoose from "mongoose";

const reportSchema = new mongoose.Schema({
  task: { type: mongoose.Schema.Types.ObjectId, ref: "Task", required: true },
  officer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  findings: { type: String, required: true, minlength: 10 },
  recommendations: { type: String, default: "" },
  latitude: Number,
  longitude: Number,
  photoUrl: String,
  status: { type: String, enum: ["Pending Approval", "Approved", "Rejected"], default: "Pending Approval" },
  hodRemarks: { type: String, default: "" }
}, { timestamps: true });

export default mongoose.model("Report", reportSchema);

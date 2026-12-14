import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema({
  property: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  guestName: String,
  guestEmail: String,
  guestPhone: String,
  visitDate: { type: Date, required: true },
  message: String,
  status: { type: String, enum: ["pending", "confirmed", "cancelled"], default: "pending" }
}, { timestamps: true });

export default mongoose.model("Appointment", appointmentSchema);

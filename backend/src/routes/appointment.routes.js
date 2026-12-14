import { Router } from "express";
import Appointment from "../models/Appointment.js";
import Property from "../models/Property.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const validVisit = (v) => v && !Number.isNaN(new Date(v).getTime()) && new Date(v) > new Date();

router.post("/guest", async (req, res, next) => {
  try {
    const { propertyId, guestName, guestEmail, guestPhone, visitDate, message } = req.body;
    if (!await Property.exists({ _id: propertyId })) return res.status(404).json({ message: "Property not found" });
    if (!guestName || !guestEmail || !validVisit(visitDate)) {
      return res.status(400).json({ message: "Name, valid email and a future visit date are required" });
    }
    const appointment = await Appointment.create({
      property: propertyId,
      guestName: guestName.trim(),
      guestEmail: guestEmail.toLowerCase().trim(),
      guestPhone: guestPhone ? guestPhone.trim() : "",
      visitDate: new Date(visitDate),
      message: message ? message.trim() : ""
    });
    res.status(201).json({ appointment });
  } catch (e) { next(e); }
});

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const { propertyId, visitDate, message, guestPhone } = req.body;
    if (!await Property.exists({ _id: propertyId })) return res.status(404).json({ message: "Property not found" });
    if (!validVisit(visitDate)) return res.status(400).json({ message: "Choose a future visit date" });
    const appointment = await Appointment.create({
      property: propertyId,
      user: req.user.id,
      guestName: req.user.name,
      guestEmail: req.user.email,
      guestPhone: guestPhone ? guestPhone.trim() : "",
      visitDate: new Date(visitDate),
      message: message ? message.trim() : ""
    });
    res.status(201).json({ appointment });
  } catch (e) { next(e); }
});

router.get("/mine", requireAuth, async (req, res, next) => {
  try {
    const properties = await Property.find({ owner: req.user.id }).sort({ createdAt: -1 });
    const propertyIds = properties.map(p => p._id);
    const [appointments, receivedAppointments] = await Promise.all([
      Appointment.find({ user: req.user.id }).populate("property").sort({ visitDate: 1 }),
      Appointment.find({ property: { $in: propertyIds } }).populate("property").sort({ visitDate: 1 })
    ]);
    res.json({ appointments, receivedAppointments, properties });
  } catch (e) { next(e); }
});

router.patch("/:id/cancel", requireAuth, async (req, res, next) => {
  try {
    // Visitor can cancel their appointment, or property owner can cancel
    const appointment = await Appointment.findById(req.params.id).populate("property");
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });
    const isVisitor = appointment.user && String(appointment.user) === req.user.id;
    const isOwner = appointment.property && String(appointment.property.owner) === req.user.id;
    if (!isVisitor && !isOwner) {
      return res.status(403).json({ message: "Not authorized to cancel this appointment" });
    }
    appointment.status = "cancelled";
    await appointment.save();
    res.json({ appointment });
  } catch (e) { next(e); }
});

router.patch("/:id/status", requireAuth, async (req, res, next) => {
  try {
    if (!["pending", "confirmed", "cancelled"].includes(req.body.status)) {
      return res.status(400).json({ message: "Invalid status. Must be pending, confirmed, or cancelled." });
    }
    const appointment = await Appointment.findById(req.params.id).populate("property");
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });
    if (String(appointment.property.owner) !== req.user.id) {
      return res.status(403).json({ message: "Only the property owner can update this appointment status" });
    }
    appointment.status = req.body.status;
    await appointment.save();
    res.json({ appointment });
  } catch (e) { next(e); }
});

export default router;

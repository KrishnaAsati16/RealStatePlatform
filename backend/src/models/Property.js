import mongoose from "mongoose";

const propertySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  propertyType: { type: String, enum: ["Apartment", "House", "Villa", "Plot", "Commercial"], default: "Apartment" },
  address: { type: String, required: true },
  city: { type: String, required: true, index: true },
  state: String,
  country: { type: String, default: "India" },
  areaSqFt: { type: Number, default: 0 },
  bedrooms: { type: Number, default: 0 },
  bathrooms: { type: Number, default: 0 },
  images: [{ url: String, fileId: String }],
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true }
}, { timestamps: true });

propertySchema.index({ title: "text", description: "text", city: "text", address: "text" });
export default mongoose.model("Property", propertySchema);

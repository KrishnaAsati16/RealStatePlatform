import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import User from "./models/User.js";
import Property from "./models/Property.js";
import bcrypt from "bcryptjs";

await connectDB();
let owner = await User.findOne({ email: "demo@sapphireiq.local" });
if (!owner) owner = await User.create({ name: "Demo Agent", email: "demo@sapphireiq.local", passwordHash: await bcrypt.hash("DemoPass123!", 12) });
const samples = [
  { title: "Modern 3BHK in Arera Colony", description: "Bright apartment with balcony, parking and contemporary interiors.", price: 9200000, propertyType: "Apartment", address: "E-7, Arera Colony", city: "Bhopal", state: "Madhya Pradesh", areaSqFt: 1650, bedrooms: 3, bathrooms: 3, images: [], owner: owner.id },
  { title: "Family Villa near Kolar Road", description: "Independent home with garden, spacious living area and peaceful surroundings.", price: 14500000, propertyType: "Villa", address: "Kolar Road", city: "Bhopal", state: "Madhya Pradesh", areaSqFt: 2400, bedrooms: 4, bathrooms: 3, images: [], owner: owner.id },
  { title: "Ready-to-build residential plot", description: "Well-connected plot close to schools, markets and public transport.", price: 3800000, propertyType: "Plot", address: "Hoshangabad Road", city: "Bhopal", state: "Madhya Pradesh", areaSqFt: 1200, bedrooms: 0, bathrooms: 0, images: [], owner: owner.id }
];
for (const item of samples) await Property.updateOne({ title: item.title, owner: owner.id }, { $setOnInsert: item }, { upsert: true });
console.log("Seed complete. Demo login: demo@sapphireiq.local / DemoPass123!");
await mongoose.disconnect();

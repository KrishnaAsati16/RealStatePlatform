import { Router } from "express";
import multer from "multer";
import Property from "../models/Property.js";
import { requireAuth } from "../middleware/auth.js";
import { uploadImageFile } from "../utils/imagekit.js";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 4 } });

router.get("/", async (req, res, next) => {
  try {
    const { q, city, type, minPrice, maxPrice, minArea } = req.query;
    const filter = {};
    if (city) filter.city = new RegExp(String(city).trim(), "i");
    if (type) filter.propertyType = type;
    if (minPrice || maxPrice) {
      filter.price = {
        ...(minPrice ? { $gte: Number(minPrice) } : {}),
        ...(maxPrice ? { $lte: Number(maxPrice) } : {})
      };
    }
    if (minArea) filter.areaSqFt = { $gte: Number(minArea) };
    if (q) filter.$text = { $search: String(q) };
    const properties = await Property.find(filter).populate("owner", "name").sort({ createdAt: -1 }).limit(100);
    res.json({ properties });
  } catch (e) { next(e); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id).populate("owner", "name email");
    if (!property) return res.status(404).json({ message: "Property not found" });
    res.json({ property });
  } catch (e) { next(e); }
});

router.post("/", requireAuth, upload.array("images", 4), async (req, res, next) => {
  try {
    const body = req.body;
    const images = [];
    for (const file of (req.files || [])) {
      const uploaded = await uploadImageFile(file, req);
      images.push(uploaded);
    }
    const property = await Property.create({
      title: body.title,
      description: body.description,
      price: Number(body.price),
      propertyType: body.propertyType || "Apartment",
      address: body.address,
      city: body.city,
      state: body.state || "",
      country: body.country || "India",
      areaSqFt: Number(body.areaSqFt || 0),
      bedrooms: Number(body.bedrooms || 0),
      bathrooms: Number(body.bathrooms || 0),
      images,
      owner: req.user.id
    });
    res.status(201).json({ property });
  } catch (e) { next(e); }
});

router.patch("/:id", requireAuth, upload.array("images", 4), async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: "Property not found" });
    if (String(property.owner) !== req.user.id) return res.status(403).json({ message: "You can edit only your own listings" });

    const fields = ["title", "description", "propertyType", "address", "city", "state", "country"];
    fields.forEach(k => {
      if (req.body[k] !== undefined && req.body[k] !== null) {
        property[k] = req.body[k];
      }
    });

    ["price", "areaSqFt", "bedrooms", "bathrooms"].forEach(k => {
      if (req.body[k] !== undefined && req.body[k] !== null && req.body[k] !== "") {
        property[k] = Number(req.body[k]);
      }
    });

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const uploaded = await uploadImageFile(file, req);
        property.images.push(uploaded);
      }
      property.images = property.images.slice(0, 4);
    }

    await property.save();
    res.json({ property });
  } catch (e) { next(e); }
});

router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: "Property not found" });
    if (String(property.owner) !== req.user.id) return res.status(403).json({ message: "You can delete only your own listings" });
    await property.deleteOne();
    res.json({ message: "Property deleted" });
  } catch (e) { next(e); }
});

export default router;

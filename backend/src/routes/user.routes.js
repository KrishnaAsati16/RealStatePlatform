import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
const router = Router();
router.get("/me", requireAuth, (req, res) => res.json({ user: { id: req.user.id, name: req.user.name, email: req.user.email } }));
export default router;

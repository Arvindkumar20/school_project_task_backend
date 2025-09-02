import express from "express";
import School from "../models/School.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

// Create school
router.post("/", upload.single("image"), async (req, res) => {
  try {
    const { name, address, city, state, contact, email_id } = req.body;

    if (!name || !address || !city || !state || !contact || !email_id) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const image = req.file ? `/uploads/schoolImages/${req.file.filename}` : undefined;

    const doc = await School.create({ name, address, city, state, contact, email_id, image });
    res.status(201).json(doc);
  } catch (err) {
    res.status(500).json({ message: err.message || "Server error" });
  }
});

// List schools (basic pagination + search by city/name)
router.get("/", async (req, res) => {
  try {
    const { page = 1, limit = 12, q = "" } = req.query;
    const filter = q
      ? { $or: [{ city: new RegExp(q, "i") }, { name: new RegExp(q, "i") }] }
      : {};
    const docs = await School.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await School.countDocuments(filter);
    res.json({ data: docs, total });
  } catch (err) {
    res.status(500).json({ message: err.message || "Server error" });
  }
});

export default router;

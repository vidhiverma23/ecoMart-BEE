// src/api/ecoSnap.js
import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();

// ✅ Initialize Groq client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// ✅ Ensure upload directory exists
const uploadDir = "uploads";
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// ✅ Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage });

// ✅ POST /api/ecoSnap
router.post("/", upload.any(), async (req, res) => {
  try {
    console.log("🟢 EcoSnap Request");

    // 🖼️ Get the uploaded file
    const file = req.files?.[0];
    if (!file) {
      console.warn("⚠️ No image uploaded!");
      return res.status(400).json({ error: "No image uploaded" });
    }

    console.log("📷 Image uploaded:", file.filename);

    const fileUrl = `${req.protocol}://${req.get("host")}/uploads/${file.filename}`;

    console.log("📤 Sending image to GROQ for vision analysis...");

    // ✅ Create Groq request
    const completion = await groq.chat.completions.create({
      model: "llava-v1.6-34b", // GROQ’s vision + text model
      messages: [
        {
          role: "system",
          content:
            "You are EcoSnap AI — a sustainability vision assistant 🌿. You identify items, materials, and provide a sustainability analysis.",
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analyze this image (${fileUrl}) and respond with a detailed JSON object containing:
              {
                "identified_item": string,
                "materials": string[],
                "sustainability_score": number (0-100),
                "eco_impact": string,
                "eco_tips": string[]
              }.
              Respond only with valid JSON.`,
            },
            { type: "image_url", image_url: fileUrl },
          ],
        },
      ],
      temperature: 0.5,
      max_tokens: 600,
    });

    const raw = completion.choices?.[0]?.message?.content?.trim() || "";
    console.log("🔁 Raw GROQ Response:", raw.substring(0, 300));

    // ✅ Try to parse JSON
    let parsed;
    try {
      const start = raw.indexOf("{");
      const end = raw.lastIndexOf("}") + 1;
      parsed = JSON.parse(raw.slice(start, end));
    } catch (e) {
      console.warn("⚠️ Could not parse JSON, fallback message:", e.message);
      parsed = {
        identified_item: "Unknown",
        materials: ["unsure"],
        sustainability_score: 50,
        eco_impact: "Medium (heuristic)",
        eco_tips: [
          "Try to reuse or recycle materials where possible ♻️",
          "Opt for biodegradable or compostable alternatives 🌱",
          "Support eco-certified brands 🌍",
        ],
      };
    }

    // ✅ Send structured response to frontend
    res.json({
      image: fileUrl,
      analysis: parsed,
    });
  } catch (error) {
    console.error("❌ EcoSnap API Error:", error.response?.data || error.message);
    res.status(500).json({
      error: error.response?.data?.error?.message || "Internal Server Error",
    });
  }
});

export default router;

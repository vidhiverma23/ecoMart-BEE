// src/api/ecoAnalyze.js
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();

// ✅ Setup uploads directory
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// ✅ Multer config for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage });

console.log("🧩 EcoImpactAnalyzer initialized");
console.log("GROQ_API_KEY:", process.env.GROQ_API_KEY ? "✅ Loaded" : "❌ Missing");

// ✅ POST /api/ecoAnalyze
router.post("/", upload.single("image"), async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      console.warn("⚠️ No image uploaded!");
      return res.status(400).json({ error: "No image uploaded" });
    }

    const imageUrl = `${req.protocol}://${req.get("host")}/uploads/${file.filename}`;
    console.log("🟢 /api/ecoAnalyze hit — Image saved at:", imageUrl);

    // ✅ Groq AI API call
    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "system",
            content:
              "You are EcoAnalyzer 🌿 — an eco-product expert that identifies materials, estimates environmental impact, and gives short sustainability tips.",
          },
          {
            role: "user",
            content: `Analyze this product image (${imageUrl}). 
                      Identify the main material type, estimate its CO2 impact (Low/Medium/High),
                      and suggest 3 actionable eco tips in a concise format.`,
          },
        ],
        temperature: 0.4,
        max_tokens: 400,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const reply =
      response.data?.choices?.[0]?.message?.content ||
      "⚠️ No AI analysis generated. Try again later.";

    console.log("🧠 Final AI Reply:", reply);

    res.json({
      image: imageUrl,
      analysis: reply,
    });
  } catch (err) {
    console.error("❌ EcoAnalyzer Error:", err.response?.data || err.message);
    res.status(500).json({
      error:
        err.response?.data?.error?.message ||
        "EcoAnalyzer failed to fetch analysis from Groq API.",
    });
  }
});

export default router;

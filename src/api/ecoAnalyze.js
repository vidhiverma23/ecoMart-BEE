// src/api/ecoAnalyze.js
import express from "express";
import multer from "multer";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import fs from "fs";
import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();

// set up uploads directory
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || ".jpg";
    cb(null, `${Date.now()}-${uuidv4()}${ext}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 8 * 1024 * 1024 } }); // 8MB limit

// ✅ Initialize Groq client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// helper: offline analysis (same as before)
function offlineAnalyze(filename, filesize) {
  const fileKB = Math.round(filesize / 1024);
  const packagingHints = [];
  const lower = filename.toLowerCase();

  if (/\b(bottle|jar|plastic|pet)\b/.test(lower)) packagingHints.push("Plastic bottle / PET");
  if (/\b(can|tin)\b/.test(lower)) packagingHints.push("Metal can / tin");
  if (/\b(box|carton|paper|cardboard)\b/.test(lower)) packagingHints.push("Paper / Cardboard packaging");
  if (/\b(glass)\b/.test(lower)) packagingHints.push("Glass packaging");

  const packaging = packagingHints.length ? packagingHints[0] : "Unknown packaging (image-based inference)";
  const estImpact = fileKB < 100 ? "Low" : fileKB < 800 ? "Medium" : "High";

  return {
    product_guess: packaging.replace("/", " / "),
    packaging,
    estimated_co2: `${estImpact} (heuristic)`,
    alternatives: [
      "Reusable alternative (e.g., refillable bottles)",
      "Buy in bulk / loose to reduce packaging",
      "Look for brands using recycled packaging",
    ],
    tips: [
      "Rinse and recycle packaging where possible",
      "Prefer refillable or refill stations",
      "Choose glass or cardboard if available — they are more recyclable than mixed plastics",
    ],
    note: "This is an offline heuristic analysis. For richer insights, provide a GROQ API key with vision support.",
  };
}

// ✅ POST /api/ecoAnalyze
router.post("/", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Missing image file" });

    const fileUrl = `${req.protocol}://${req.get("host")}/uploads/${path.basename(req.file.path)}`;
    const filename = req.file.originalname || req.file.filename;
    const filesize = req.file.size || 0;

    console.log("🟢 /api/ecoAnalyze hit — saved:", req.file.filename);
    console.log("Image URL:", fileUrl);

    if (process.env.GROQ_API_KEY) {
      try {
        const prompt = `
You are EcoAnalyzer 🌍, an AI environmental expert. 
Inspect the product image at the given URL and respond ONLY with a valid JSON object with these keys:
- product_guess
- packaging
- estimated_co2
- alternatives (array of 3 items)
- tips (array of 3 items)
- additional_notes
The image URL is: ${fileUrl}
`;

        console.log("📤 Sending request to GROQ for analysis...");

        const completion = await groq.chat.completions.create({
          model: "llava-v1.6-34b", // Vision + Text reasoning model
          messages: [
            { role: "system", content: "You are an environmental sustainability analyst AI." },
            { role: "user", content: prompt },
          ],
          temperature: 0.2,
          max_tokens: 600,
        });

        const raw = completion.choices?.[0]?.message?.content?.trim() || "";
        console.log("🔁 Raw GROQ response:", raw.substring(0, 800));

        // try parse JSON
        let parsed;
        try {
          const start = raw.indexOf("{");
          const end = raw.lastIndexOf("}") + 1;
          parsed = JSON.parse(raw.slice(start, end));
        } catch (e) {
          console.warn("⚠️ Could not parse AI JSON; falling back to offline analysis", e?.message);
          parsed = offlineAnalyze(filename, filesize);
        }

        return res.json({ image: fileUrl, analysis: parsed });
      } catch (aiErr) {
        console.error("❌ GROQ analysis failed:", aiErr?.message || aiErr);
      }
    }

    // Offline fallback
    const fallback = offlineAnalyze(filename, filesize);
    return res.json({ image: fileUrl, analysis: fallback });
  } catch (err) {
    console.error("❌ /api/ecoAnalyze error:", err);
    res.status(500).json({ error: "Failed to analyze image" });
  }
});

export default router;

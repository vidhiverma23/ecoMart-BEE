// backend/api/ecoSnap.js
import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import axios from "axios";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();
const groqKey = process.env.GROQ_API_KEY;
const openaiKey = process.env.OPENAI_API_KEY;

// ✅ Ensure uploads folder
const uploadDir = "uploads";
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// ✅ Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage });

// ✅ POST /api/ecoSnap
router.post("/", upload.single("image"), async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: "No image uploaded" });

    const imageUrl = `http://localhost:5050/uploads/${file.filename}`;
    console.log("📸 Uploaded:", imageUrl);

    // 🧠 Groq AI call
    const aiRes = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "system",
            content:
              "You are EcoSnap AI — analyze materials, give eco score (0–100), and eco-friendly tips.",
          },
          {
            role: "user",
            content: `Analyze this image: ${imageUrl}. Provide sustainability rating and 3 eco-tips.`,
          },
        ],
      },
      { headers: { Authorization: `Bearer ${groqKey}` } }
    );

    const aiText = aiRes.data?.choices?.[0]?.message?.content || "No analysis.";
    console.log("🧠 AI Response:", aiText);

    // 🔊 Optional TTS via OpenAI
    let audioUrl = null;
    if (openaiKey && openaiKey.startsWith("sk-")) {
      const client = new OpenAI({ apiKey: openaiKey });
      const tts = await client.audio.speech.create({
        model: "gpt-4o-mini-tts",
        voice: "alloy",
        input: aiText,
      });
      const audioPath = path.join(uploadDir, `${Date.now()}-eco-voice.mp3`);
      const buffer = Buffer.from(await tts.arrayBuffer());
      fs.writeFileSync(audioPath, buffer);
      audioUrl = `http://localhost:5050/${audioPath}`;
      console.log("🔊 Voice generated:", audioUrl);
    }

    res.json({ image: imageUrl, analysis: aiText, audio: audioUrl });
  } catch (err) {
    console.error("❌ EcoSnap Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

export default router;

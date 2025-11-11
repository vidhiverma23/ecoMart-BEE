import express from "express";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();

console.log("🧩 Environment check:");
console.log("GROQ_API_KEY:", process.env.GROQ_API_KEY ? "✅ Loaded" : "❌ Missing");

router.post("/", async (req, res) => {
  console.log("🟢 /api/ecoCoach endpoint hit!");

  try {
    const { prompt } = req.body;
    if (!prompt?.trim()) {
      return res.status(400).json({ error: "Prompt cannot be empty" });
    }

    console.log("📩 Prompt received:", prompt);

    // ✅ Updated active model (as of November 2025)
    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "system",
            content:
              "You are EcoCoach 🌱 — a friendly sustainability mentor who gives short, actionable, emoji-filled eco tips 🌎♻️💧.",
          },
          { role: "user", content: prompt },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const reply =
      response.data?.choices?.[0]?.message?.content || "⚠️ No advice generated.";
    console.log("✅ AI Reply:", reply);
    res.json({ reply });
  } catch (err) {
    console.error("❌ EcoCoach API Error:");
    console.error("Message:", err.message);
    console.error("Response Data:", err.response?.data);
    console.error("Status:", err.response?.status);

    // Custom fallback messages for clarity
    if (err.response?.status === 401) {
      return res.json({
        reply: "🚫 Invalid or expired Groq API key. Please check your .env key.",
      });
    }
    if (err.response?.status === 400) {
      return res.json({
        reply:
          "⚙️ Model issue detected — try switching to `llama-3.1-8b-instant` in your API code.",
      });
    }

    return res.json({
      reply:
        "🌱 EcoCoach Tip: Turn off unused devices, use reusable bottles, and recycle ♻️. (AI temporarily offline)",
    });
  }
});

export default router;

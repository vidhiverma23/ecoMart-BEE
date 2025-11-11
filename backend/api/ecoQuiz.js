import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";
import { ecoQuizData } from "../data/ecoQuizData.mjs";

dotenv.config();
const router = express.Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// 🌱 EcoQuiz API Route
router.post("/", async (req, res) => {
  console.log("🟢 /api/ecoQuiz endpoint hit!");
  console.log("🔑 OPENAI_API_KEY:", process.env.OPENAI_API_KEY ? "✅ Loaded" : "❌ Missing");

  const { topic } = req.body;

  try {
    // ✅ Try using OpenAI first (if quota + API available)
    if (process.env.OPENAI_API_KEY && !process.env.OPENAI_API_KEY.includes("dummy")) {
      const prompt = `
      Create a 20-question sustainability quiz in JSON array format.
      Each question should include: "question", "options" (array of 4), "answer", and "explanation".
      Questions should be clear, educational, and interesting.
      Topic: ${topic || "environment and sustainability"}.
      `;

      console.log("📤 Sending request to OpenAI...");

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
      });

      console.log("✅ Got OpenAI response.");

      let text = completion.choices?.[0]?.message?.content?.trim() || "";
      console.log("🧾 Raw AI response received.");

      // 🧩 Try parsing OpenAI JSON
      let quiz;
      try {
        const start = text.indexOf("[");
        const end = text.lastIndexOf("]") + 1;
        quiz = JSON.parse(text.slice(start, end));
      } catch (err) {
        console.warn("⚠️ AI response not valid JSON — using fallback quiz.");
        quiz = ecoQuizData.sort(() => 0.5 - Math.random()).slice(0, 15);
      }

      console.log(`✅ Sending ${quiz.length} quiz questions.`);
      return res.json({ quiz });
    }

    // ⚡ Offline fallback (if OpenAI quota exceeded or key missing)
    console.log("⚠️ Using local ecoQuizData fallback (no OpenAI or quota hit).");
    const shuffled = ecoQuizData.sort(() => 0.5 - Math.random());
    const quiz = shuffled.slice(0, 15); // Random 15 from 60
    return res.json({ quiz });
  } catch (err) {
    console.error("❌ EcoQuiz API Error:", err.message);

    // 💡 Graceful fallback for rate limit / 429
    if (err.response?.status === 429) {
      return res.json({
        quiz: [
          {
            question: "EcoCoach is recharging its solar panels ☀️ — try again later!",
            options: ["Okay!", "Will do!", "Got it!", "Thanks!"],
            answer: "Okay!",
            explanation: "You’ve temporarily hit the OpenAI rate limit. Try again soon!",
          },
        ],
      });
    }

    // 💚 Always return something — no empty screen ever
    const shuffled = ecoQuizData.sort(() => 0.5 - Math.random());
    const quiz = shuffled.slice(0, 10);
    res.status(200).json({ quiz });
  }
});

export default router;

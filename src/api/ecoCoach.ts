import OpenAI from "openai";
import express from "express";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://api.openai.com/v1", // ✅ personal key uses standard endpoint
});

router.post("/", async (req, res) => {
  const { prompt } = req.body;
  console.log("🟢 Prompt received:", prompt);

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are EcoCoach, a friendly sustainability expert. Give short, useful eco tips with emojis 🌱🌍💧♻️.",
        },
        { role: "user", content: prompt },
      ],
    });

    const reply = completion.choices[0].message.content;
    console.log("✅ Reply:", reply);
    res.json({ reply });
  } catch (err) {
    console.error("❌ Error:", err);
    res.status(500).json({ error: "Unable to fetch response" });
  }
});

export default router;

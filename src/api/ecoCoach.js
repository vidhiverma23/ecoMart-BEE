import express from "express";
import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();

// 🧩 Environment check
console.log("🧩 Environment check:");
console.log("GROQ_API_KEY:", process.env.GROQ_API_KEY ? "✅ Loaded" : "❌ Missing");

// ✅ Initialize Groq client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// ✅ POST /api/ecoCoach
router.post("/", async (req, res) => {
  console.log("🟢 /api/ecoCoach endpoint hit!");

  try {
    const { prompt, type } = req.body; // type = 'chatbot' | 'analyzer'

    if (!prompt || !prompt.trim()) {
      return res.status(400).json({ error: "Prompt cannot be empty" });
    }

    console.log("📩 Prompt received:", prompt);

    // 🧠 Choose model and tone dynamically
    const systemPrompt =
      type === "analyzer"
        ? "You are EcoAnalyzer 🌍, an environmental intelligence assistant. Analyze the environmental impact, carbon footprint, recyclability, and sustainability of the described product. Be concise, factual, and solution-oriented."
        : "You are EcoCoach 🌿, a friendly sustainability mentor. Give short, practical eco tips using emojis like 🌱🌍💧♻️ and an encouraging tone.";

    console.log("⚙️ Selected role:", type || "chatbot");

    // 🔮 Query GROQ
    const completion = await groq.chat.completions.create({
  model: "llama-3.1-8b-instant", // ✅ correct and supported
  messages: [
    { role: "system", content: systemPrompt },
    { role: "user", content: prompt },
  ],
  temperature: 0.7,
  max_tokens: 300,
});


    if (
      !completion ||
      !completion.choices ||
      !completion.choices[0]?.message?.content
    ) {
      console.warn("⚠️ GROQ returned empty or malformed response:", completion);
      return res.json({
        reply:
          "🤖 Sorry, I couldn’t think of a tip right now — please try again in a few seconds 🌍",
      });
    }

    const reply = completion.choices[0].message.content.trim();
    console.log("💬 GROQ Reply:", reply);

    res.json({ reply });
  } catch (err) {
    console.error("❌ EcoCoach API Error:", err);

    // Detailed GROQ error debugging
    if (err.response) {
      console.error("📡 GROQ Response Error:", err.response.status, err.response.data);
    }

    // Rate-limit or network-related fallback
    if (err.response?.status === 429) {
      return res.json({
        reply:
          "⚡ EcoCoach is recharging its solar panels ☀️ — try again later! Meanwhile, reuse glass jars instead of plastic ♻️.",
      });
    }

    // Generic safe fallback
    res.json({
      reply:
        "🌱 EcoCoach Tip: Use reusable bags, bottles, and cups — tiny habits make a big impact! 💚",
    });
  }
});

export default router;

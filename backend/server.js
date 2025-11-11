// server.js
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import * as dotenv from "dotenv";

// ✅ Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, ".env") });

// ✅ Import API routes
import ecoCoachRouter from "./src/api/ecoCoach.js";
import ecoQuizRouter from "./src/api/ecoQuiz.js";
import ecoAnalyzeRouter from "./src/api/ecoAnalyze.js";
import ecoSnapRouter from "./src/api/ecoSnap.js";

// ✅ Initialize Express app
const app = express();
const PORT = process.env.PORT || 5050;

// 🧩 Environment Debug
console.log("🧩 Environment check:");
console.log("GROQ_API_KEY:", process.env.GROQ_API_KEY ? "✅ Loaded" : "❌ Missing");
console.log("PORT:", PORT);

// ✅ CORS Setup — Allow Localhost + Vercel
const allowedOrigins = [
  "http://localhost:8080",
  "http://127.0.0.1:8080",
  "http://localhost:3000",
  "http://localhost:5050",
  "https://eco-bloom-engine.vercel.app",
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        console.warn("❌ CORS blocked request from:", origin);
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// ✅ Middleware
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true }));

// 🛰️ Request Logger
app.use((req, res, next) => {
  console.log(`🛰️ [${req.method}] ${req.url}`);
  next();
});

// ✅ Serve uploaded media (EcoSnap)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ✅ Mount Routes
app.use("/api/ecoCoach", ecoCoachRouter);
app.use("/api/ecoQuiz", ecoQuizRouter);
app.use("/api/ecoAnalyze", ecoAnalyzeRouter);
app.use("/api/ecoSnap", ecoSnapRouter);

// ✅ Health Dashboard
app.get("/api/health", (req, res) => {
  const groqStatus = process.env.GROQ_API_KEY ? "✅ Loaded" : "❌ Missing";
  const nodeVersion = process.version;
  const timestamp = new Date().toLocaleString();

  res.send(`
  <html>
    <head>
      <title>EcoBloom Engine Health 🌿</title>
      <style>
        body {
          font-family: 'Inter', sans-serif;
          background: linear-gradient(135deg, #d1fae5, #a7f3d0);
          color: #064e3b;
          text-align: center;
          padding: 40px;
        }
        .card {
          background: #fff;
          border-radius: 15px;
          padding: 20px;
          box-shadow: 0 4px 10px rgba(0,0,0,0.1);
          display: inline-block;
          min-width: 400px;
        }
        code {
          background: #ecfdf5;
          color: #065f46;
          padding: 3px 8px;
          border-radius: 5px;
        }
        ul {
          list-style: none;
          padding: 0;
          text-align: left;
          font-size: 1rem;
        }
      </style>
    </head>
    <body>
      <h1>🌱 EcoBloom Engine Status</h1>
      <div class="card">
        <p><b>Groq API Key:</b> ${groqStatus}</p>
        <p><b>Node.js:</b> ${nodeVersion}</p>
        <p><b>Time:</b> ${timestamp}</p>
        <h3>📡 Endpoints</h3>
        <ul>
          <li>💬 /api/ecoCoach</li>
          <li>🧠 /api/ecoQuiz</li>
          <li>🧾 /api/ecoAnalyze</li>
          <li>🎙️ /api/ecoSnap</li>
          <li>❤️ /api/health</li>
          <li>📁 /uploads</li>
        </ul>
      </div>
    </body>
  </html>`);
});

// ✅ Serve Frontend (Vite Build)
const distPath = path.join(__dirname, "dist");
app.use(express.static(distPath));

// ✅ SPA-safe fallback (Express 5+)
try {
  app.get("/*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
} catch (err) {
  console.warn("⚠️ SPA fallback setup failed:", err.message);
}

// ✅ Global Error Handler
app.use((err, req, res, next) => {
  console.error("🔥 Server Error:", err.message);
  if (err.message.includes("CORS")) {
    return res.status(403).json({ error: "CORS Error: Origin not allowed." });
  }
  res.status(500).json({
    error: "Internal Server Error",
    details: err.message || "Unexpected issue occurred.",
  });
});

// ✅ Start Server
app.listen(PORT, () => {
  console.log(`\n🚀 EcoBloom Engine Live!`);
  console.log(`🌍 Local URL: http://localhost:${PORT}`);
  console.log(`
  ┌───────────────────────────────┐
  │  🌿 ACTIVE API ENDPOINTS      │
  ├───────────────────────────────┤
  │  💬 /api/ecoCoach (Groq AI)   │
  │  🧠 /api/ecoQuiz              │
  │  🧾 /api/ecoAnalyze           │
  │  🎙️ /api/ecoSnap              │
  │  ❤️ /api/health               │
  │  📁 /uploads (static files)   │
  └───────────────────────────────┘
  `);
});

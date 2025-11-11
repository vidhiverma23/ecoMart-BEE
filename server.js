// server.js
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import * as dotenv from "dotenv";

// ✅ Import API routes
import ecoCoachRouter from "./src/api/ecoCoach.js";
import ecoQuizRouter from "./src/api/ecoQuiz.js";
import ecoAnalyzeRouter from "./src/api/ecoAnalyze.js";
import ecoSnapRouter from "./src/api/ecoSnap.js";

// ✅ Setup paths & load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, ".env") });

// ✅ Initialize Express
const app = express();
const PORT = process.env.PORT || 5050;

// 🧩 Environment Info (debug + demo)
console.log("🧩 Environment check:");
console.log("OPENAI_API_KEY:", process.env.OPENAI_API_KEY ? "✅ Loaded" : "❌ Missing");
console.log("OPENAI_PROJECT_ID:", process.env.OPENAI_PROJECT_ID || "⚠️ Not set");

// ✅ Allowed Origins
const allowedOrigins = [
  "http://localhost:8080",
  "http://127.0.0.1:8080",
  "http://localhost:3000",
];

// ✅ CORS Setup
app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      console.warn("❌ CORS blocked request from:", origin);
      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// ✅ Middlewares
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true }));

// 🛰️ Request Logger
app.use((req, res, next) => {
  console.log(`🛰️ [${req.method}] ${req.url}`);
  next();
});

// ✅ Serve uploaded files (for EcoSnap)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ✅ Mount API Routes
app.use("/api/ecoCoach", ecoCoachRouter);
app.use("/api/ecoQuiz", ecoQuizRouter);
app.use("/api/ecoAnalyze", ecoAnalyzeRouter);
app.use("/api/ecoSnap", ecoSnapRouter);

// ✅ Health Dashboard (for judges)
app.get("/api/health", (req, res) => {
  const openaiStatus = process.env.OPENAI_API_KEY ? "✅ Loaded" : "❌ Missing";
  const projectId = process.env.OPENAI_PROJECT_ID || "⚠️ Not set";
  const nodeVersion = process.version;
  const timestamp = new Date().toLocaleString();

  const html = `
  <html>
    <head>
      <title>EcoBloom Health Check 🌿</title>
      <style>
        body {
          font-family: "Inter", sans-serif;
          background: linear-gradient(to right, #d7f3e3, #e0f2f1);
          color: #065f46;
          padding: 40px;
          text-align: center;
        }
        h1 { font-size: 2rem; }
        .status {
          background: white;
          border-radius: 15px;
          padding: 20px;
          box-shadow: 0 2px 6px rgba(0,0,0,0.1);
          display: inline-block;
          margin-top: 30px;
          text-align: left;
        }
        code {
          background: #ecfdf5;
          padding: 4px 8px;
          border-radius: 5px;
          color: #065f46;
        }
        table {
          margin: 20px auto;
          border-collapse: collapse;
          width: 80%;
        }
        td {
          padding: 10px 20px;
          border-bottom: 1px solid #d1fae5;
        }
        ul { list-style: none; padding: 0; }
      </style>
    </head>
    <body>
      <h1>🌿 EcoBloom Engine Health Dashboard</h1>
      <p>Everything you need to confirm your backend is live and ready.</p>

      <div class="status">
        <table>
          <tr><td><b>Server Status</b></td><td>✅ Running Smoothly</td></tr>
          <tr><td><b>OpenAI API Key</b></td><td>${openaiStatus}</td></tr>
          <tr><td><b>Project ID</b></td><td>${projectId}</td></tr>
          <tr><td><b>Node.js Version</b></td><td>${nodeVersion}</td></tr>
          <tr><td><b>Time</b></td><td>${timestamp}</td></tr>
        </table>
      </div>

      <h3>📡 Active Endpoints</h3>
      <ul style="font-size:1.1rem;">
        <li>💬 <code>/api/ecoCoach</code></li>
        <li>🧠 <code>/api/ecoQuiz</code></li>
        <li>🧾 <code>/api/ecoAnalyze</code></li>
        <li>🎙️ <code>/api/ecoSnap</code></li>
        <li>❤️ <code>/api/health</code></li>
        <li>📁 <code>/uploads</code></li>
      </ul>

      <p style="margin-top:40px; font-size:0.9rem; color:#047857;">
        EcoBloom Engine © ${new Date().getFullYear()} 🌎
      </p>
    </body>
  </html>
  `;

  res.setHeader("Content-Type", "text/html");
  res.send(html);
});

// ✅ Serve Frontend Build
const distPath = path.join(__dirname, "dist");
app.use(express.static(distPath));

// ✅ SPA-safe fallback (Express 5.x fix)
try {
  const expressVersion = parseInt(express.version?.split(".")[0]) || 5;
  app.get("/*", (req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

} catch (err) {
  console.warn("⚠️ SPA fallback setup failed:", err.message);
}

// ✅ Global Error Handler
app.use((err, req, res, next) => {
  console.error("🔥 Server Error:", err.stack || err.message);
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
  console.log(`🌍 URL: http://localhost:${PORT}`);
  console.log(`
  ┌───────────────────────────────┐
  │  🌿 ACTIVE API ENDPOINTS      │
  ├───────────────────────────────┤
  │  💬 /api/ecoCoach             │
  │  🧠 /api/ecoQuiz              │
  │  🧾 /api/ecoAnalyze           │
  │  🎙️ /api/ecoSnap              │
  │  ❤️ /api/health               │
  │  📁 /uploads (static files)   │
  └───────────────────────────────┘
  `);
});

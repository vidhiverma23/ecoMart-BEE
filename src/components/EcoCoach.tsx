import { useState } from "react";
import { motion } from "framer-motion";

export default function EcoCoach() {
  const [input, setInput] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Auto-detect API base URL (works in dev + prod)
const API_BASE =
  import.meta.env.MODE === "development"
    ? "http://localhost:5050" // backend port
    : window.location.origin;
 // same origin when deployed

  const askCoach = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setResponse("");

    try {
      console.log("🌍 Sending request to:", `${API_BASE}/api/ecoCoach`);

      const res = await fetch(`${API_BASE}/api/ecoCoach`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: input }),
      });

      // Handle non-2xx responses gracefully
      if (!res.ok) {
        const errorText = await res.text();
        console.error("❌ Backend returned error:", res.status, errorText);
        throw new Error(`EcoCoach API error: ${res.status}`);
      }

      const data = await res.json();
      console.log("✅ AI Reply Received:", data);

      setResponse(data.reply || "No advice available at the moment 🌍");
    } catch (err: unknown) {
      console.error("❌ EcoCoach Frontend Error:", err);
      setResponse("⚠️ Could not fetch advice right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      className="bg-green-50 rounded-2xl p-5 shadow-md mt-6 w-full max-w-lg mx-auto border border-green-200"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h2 className="text-xl font-semibold text-green-800 flex items-center justify-center gap-2">
        🌿 Ask EcoCoach
      </h2>
      <p className="text-sm text-gray-600 mb-3 text-center">
        Get AI-powered sustainability tips!
      </p>

      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 border border-green-300 rounded-md p-2 outline-none focus:ring-2 focus:ring-green-400"
          placeholder="Ask: How can I reduce my carbon footprint?"
        />
        <button
          onClick={askCoach}
          disabled={loading}
          className={`${
            loading
              ? "bg-green-400 cursor-not-allowed"
              : "bg-green-600 hover:bg-green-700"
          } text-white px-4 py-2 rounded-md transition-all duration-200`}
        >
          {loading ? "Thinking..." : "Ask"}
        </button>
      </div>

      {response && (
        <motion.p
          className="mt-4 bg-white p-3 rounded-md text-gray-800 shadow-sm border border-green-100 leading-relaxed"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          {response}
        </motion.p>
      )}
    </motion.div>
  );
}

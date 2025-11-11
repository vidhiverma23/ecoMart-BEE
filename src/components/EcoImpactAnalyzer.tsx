import { useState, useRef } from "react";

interface EcoAnalysis {
  product_guess: string;
  packaging: string;
  estimated_co2: string;
  alternatives: string[];
  tips: string[];
  additional_notes?: string;
}

interface EcoReport {
  image?: string;
  analysis?: EcoAnalysis;
  error?: string;
}

export default function EcoImpactAnalyzer() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<EcoReport | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const API_BASE =
    import.meta.env.MODE === "development"
      ? "http://localhost:5050"
      : window.location.origin;

  const handlePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] || null;
    setFile(f);
    setReport(null);
    if (f) setPreview(URL.createObjectURL(f));
  };

  const handleUpload = async () => {
    if (!file) return alert("Please choose an image first.");
    setLoading(true);
    setReport(null);

    try {
      const fd = new FormData();
      fd.append("image", file);
      fd.append("metadata", JSON.stringify({ uploadedAt: new Date().toISOString() }));

      const res = await fetch(`${API_BASE}/api/ecoAnalyze`, {
        method: "POST",
        body: fd,
      });

      const data: EcoReport = await res.json();

      if (res.ok) {
        setReport(data);
      } else {
        console.error("API error:", data);
        setReport({ error: data.error || "Unknown error" });
      }
    } catch (err) {
      console.error("❌ Network error:", err);
      setReport({ error: "Network error" });
    } finally {
      setLoading(false);
    }
  };

  const clearAll = () => {
    setFile(null);
    setPreview(null);
    setReport(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-md max-w-2xl mx-auto">
      <h3 className="text-xl font-semibold text-green-800 mb-2">
        📷 AI Eco Impact Analyzer
      </h3>
      <p className="text-sm text-gray-600 mb-4">
        Upload a product or receipt image — EcoAI will estimate packaging, CO₂
        impact and recommend eco swaps.
      </p>

      <div className="flex gap-3 items-center mb-4">
        <input ref={inputRef} onChange={handlePick} type="file" accept="image/*" />
        <button
          onClick={() => inputRef.current?.click()}
          className="bg-green-600 text-white px-3 py-2 rounded-md"
        >
          Choose Image
        </button>
        <button
          onClick={handleUpload}
          disabled={!file || loading}
          className="bg-emerald-600 text-white px-3 py-2 rounded-md disabled:opacity-50"
        >
          {loading ? "Analyzing..." : "Analyze"}
        </button>
        <button
          onClick={clearAll}
          className="ml-auto text-sm text-gray-600 hover:text-gray-800"
        >
          Clear
        </button>
      </div>

      {preview && (
        <div className="mb-4">
          <img
            src={preview}
            alt="preview"
            className="max-h-48 object-contain mx-auto rounded-md border"
          />
        </div>
      )}

      {report && (
        <div className="mt-4 bg-green-50 p-4 rounded-md border border-green-100">
          <h4 className="text-lg font-semibold text-green-700 mb-2">
            🌍 Eco Impact Report
          </h4>

          {report.image && (
            <div className="mb-3">
              <img
                src={report.image}
                alt="uploaded"
                className="max-h-40 object-contain rounded"
              />
            </div>
          )}

          {report.analysis ? (
            <>
              <p className="mb-1">
                <strong>Product (guess):</strong>{" "}
                {report.analysis.product_guess}
              </p>
              <p className="mb-2">
                <strong>Packaging:</strong> {report.analysis.packaging}
              </p>
              <p className="mb-2">
                <strong>Estimated CO₂ impact:</strong>{" "}
                {report.analysis.estimated_co2}
              </p>

              <div className="mb-2">
                <strong>Top alternatives:</strong>
                <ul className="list-disc ml-6">
                  {report.analysis.alternatives.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>

              <div className="mb-2">
                <strong>Tips:</strong>
                <ul className="list-disc ml-6">
                  {report.analysis.tips.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>

              {report.analysis.additional_notes && (
                <p className="text-sm text-gray-700 mt-2">
                  <strong>Notes:</strong> {report.analysis.additional_notes}
                </p>
              )}
            </>
          ) : (
            <p className="text-sm text-red-600">
              No analysis available — {report.error || "try again"}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

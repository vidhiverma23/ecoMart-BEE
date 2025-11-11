import { useEffect, useRef, useState } from "react";
import Navbar from "@/components/Navbar";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import html2canvas from "html2canvas";
import { saveAs } from "file-saver";
import EcoCoach from "@/components/EcoCoach";
import EcoQuiz from "@/components/EcoQuiz";
import EcoImpactAnalyzer from "@/components/EcoImpactAnalyzer";
import EcoSnap from "@/components/EcoSnap";
import { getRandomEcoQuote } from "@/utils/ecoQuotes";

const quote = getRandomEcoQuote();

interface Product {
  id: string;
  name: string;
  sustainability_score?: number;
  category?: string;
}

interface Order {
  id: string;
  product_id?: string;
  quantity?: number;
  carbon_saved: number;
  created_at: string;
  products?: Product;
}

interface CarbonRecord {
  user: string;
  carbon_saved: number;
  date: string;
}

const CarbonTracker: React.FC = () => {
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [carbonHistory, setCarbonHistory] = useState<CarbonRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCarbon, setTotalCarbon] = useState(0);
  const [ecoScore, setEcoScore] = useState(0);
  const [impactMessage, setImpactMessage] = useState("");
  const [toneMessage, setToneMessage] = useState("");
  const [username, setUsername] = useState("EcoMart User");

  const [activeTab, setActiveTab] = useState<
    "coach" | "quiz" | "analyzer" | "ecosnap"
  >("coach");

  const shareRef = useRef<HTMLDivElement>(null);

  // ✅ Fetch user and load initial data
  useEffect(() => {
    const fetchUserAndData = async () => {
      try {
        const { data: userData, error } = await supabase.auth.getUser();
        if (error) console.warn("⚠️ Supabase auth error:", error.message);

        const userEmail = userData?.user?.email || "EcoMart Hero";
        setUsername(userEmail.split("@")[0]);
        const uid = userData?.user?.id;

        if (uid) await fetchOrders(uid);
        else loadMockOrders();

        await fetchCarbonHistory(userEmail.split("@")[0]);
      } catch (err) {
        console.error("❌ Supabase connection failed:", err);
        loadMockOrders();
      }
    };

    fetchUserAndData();
  }, []);

  // 🧩 Mock orders fallback
  const loadMockOrders = () => {
    const mockData: Order[] = [
      {
        id: "1",
        product_id: "p1",
        quantity: 1,
        carbon_saved: 5,
        created_at: new Date().toISOString(),
        products: { id: "", name: "Eco Bottle", sustainability_score: 80 },
      },
      {
        id: "2",
        product_id: "p2",
        quantity: 1,
        carbon_saved: 3,
        created_at: new Date(Date.now() - 86400000).toISOString(),
        products: { id: "", name: "Reusable Bag", sustainability_score: 60 },
      },
    ];
    setOrders(mockData);
    calculateImpact(mockData);
    setLoading(false);
  };

  // ✅ Fetch orders from Supabase
  const fetchOrders = async (uid: string) => {
    setLoading(true);
    const { data, error } = await supabase
      .from("orders")
      .select(
        "*, products!orders_product_id_fkey(sustainability_score, name, category)"
      )
      .eq("user_id", uid)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("❌ Error loading data:", error);
      toast({
        title: "Error",
        description: "Unable to load your Eco data.",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    if (!data || data.length === 0) {
      console.warn("⚠️ No Supabase data found — using mock data.");
      loadMockOrders();
      return;
    }

    setOrders(data);
    calculateImpact(data);
  };

  // ✅ Calculate carbon impact and tone message
  const calculateImpact = (data: Order[]) => {
    const totalCarbonSaved = data.reduce(
      (sum, o) => sum + (o.carbon_saved || 0),
      0
    );
    const totalScore = data.reduce(
      (sum, o) => sum + (o.products?.sustainability_score || 0),
      0
    );
    const avgScore = data.length > 0 ? Math.round(totalScore / data.length) : 0;

    setTotalCarbon(totalCarbonSaved);
    setEcoScore(avgScore);

    const trees = Math.round(totalCarbonSaved / 1.5);
    const distance = Math.round(totalCarbonSaved * 3.8);

    const tone =
      avgScore >= 90
        ? "🌟 Legendary Eco Hero — Inspiring millions!"
        : avgScore >= 70
        ? "🌿 Sustainability Star — You’re leading the way!"
        : avgScore >= 50
        ? "⚡ Keep Going — Every action matters!"
        : "🌱 Eco Explorer — Start small, grow big!";

    const message =
      totalCarbonSaved > 0
        ? `You’ve saved ${totalCarbonSaved.toFixed(
            2
          )} kg CO₂ — 🌳 ${trees} trees planted, 🚗 ${distance} km skipped!`
        : "You haven’t made any sustainable purchases yet — start making impact 🌍";

    setImpactMessage(message);
    setToneMessage(tone);
    setLoading(false);
  };

  // ✅ Fetch carbon tracking data
  const fetchCarbonHistory = async (user: string) => {
    try {
      const res = await fetch(`http://localhost:5650/api/carbonTrack/${user}`);
      const json = await res.json();
      if (Array.isArray(json)) setCarbonHistory(json);
    } catch (err) {
      console.error("❌ Failed to fetch carbon history:", err);
      // fallback dummy data
      setCarbonHistory([
        { user, carbon_saved: 3, date: new Date(Date.now() - 86400000).toISOString() },
        { user, carbon_saved: 5, date: new Date().toISOString() },
      ]);
    }
  };

  // ✅ Record new carbon event + refresh graph live
  const recordCarbon = async (value: number) => {
    try {
      const newRecord = {
        user: username,
        carbon_saved: value,
        date: new Date().toISOString(),
      };
      setCarbonHistory((prev) => [...prev, newRecord]); // instant UI update

      await fetch("http://localhost:5650/api/carbonTrack", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newRecord),
      });

      toast({
        title: "✅ Carbon Saved!",
        description: `Recorded ${value.toFixed(1)} kg CO₂ saved 🌿`,
      });
    } catch (err) {
      console.error("❌ Error saving carbon record:", err);
    }
  };

  // 🖼 Downloadable Eco Impact Card
  const handleShareImpact = async () => {
    if (!shareRef.current) return;
    const canvas = await html2canvas(shareRef.current, {
      backgroundColor: "#ffffff",
      scale: 2,
    });
    canvas.toBlob((blob) => {
      if (blob) saveAs(blob, `EcoImpact_${username}.png`);
    });
    toast({
      title: "🌍 Eco Impact Image Ready!",
      description: "Saved as EcoImpact.png — ready to share!",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-green-100 to-white">
      <Navbar />
      <div className="container mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold mb-6 text-green-800">
          🌿 Carbon Footprint Tracker
        </h1>
        <p className="text-muted-foreground mb-8">
          Your personalized sustainability dashboard
        </p>

        {loading ? (
          <p>Loading data...</p>
        ) : (
          <>
            {/* 🖼 Impact Card */}
            <div
              ref={shareRef}
              className="relative bg-gradient-to-tr from-green-200 via-emerald-100 to-sky-100 p-8 rounded-2xl shadow-2xl text-center overflow-hidden"
            >
              <img
                src="/ecomart-logo.png"
                alt="EcoMart Logo"
                className="absolute bottom-4 right-4 w-16 opacity-30"
              />
              <h2 className="text-2xl font-semibold text-green-900 mb-2">
                🌎 {username}
              </h2>
              <p className="text-lg text-green-800 mb-4">{toneMessage}</p>
              <p className="text-3xl font-bold text-green-700">
                {impactMessage}
              </p>
              <div className="mt-4 text-sm text-green-700 font-medium">
                Powered by <span className="font-semibold">EcoMart ♻️</span>
              </div>
            </div>

            {/* 📊 Live CO₂ Graph */}
            <div className="mt-10 bg-white rounded-xl shadow-md p-6">
              <h3 className="text-xl font-semibold mb-4 text-green-800">
                CO₂ Reduction Over Time
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart
                  data={
                    carbonHistory.length > 0
                      ? carbonHistory.map((c) => ({
                          date: new Date(c.date).toLocaleDateString("en-IN", {
                            month: "short",
                            day: "numeric",
                          }),
                          carbon: c.carbon_saved,
                        }))
                      : [
                          { date: "Day 1", carbon: 3 },
                          { date: "Day 2", carbon: 5 },
                          { date: "Day 3", carbon: 7 },
                        ]
                  }
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="carbon"
                    stroke="#16a34a"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* 🌍 Share Button */}
            <div className="text-center mt-8">
              <button
                onClick={handleShareImpact}
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:scale-105 transform transition-all duration-300 text-white font-semibold px-6 py-3 rounded-xl shadow-md"
              >
                🌎 Share My Eco Impact
              </button>
              <p className="text-sm text-muted-foreground mt-2">
                Download your EcoMart impact certificate and share proudly 💚
              </p>
            </div>

            {/* 🌱 EcoCoach Hub */}
            <div className="mt-10 text-center">
              <p className="text-green-700 italic mb-4">{quote}</p>
              <div className="bg-green-50 rounded-2xl shadow-md border border-green-200 p-6 max-w-2xl mx-auto">
                <h2 className="text-2xl font-bold text-green-800 mb-4">
                  🌿 EcoCoach AI Hub
                </h2>
                <p className="text-gray-600 mb-6">
                  Choose your mode: get AI advice 💬, test knowledge 🧠, analyze
                  products 📷, or talk to AI 🎤!
                </p>

                {/* Tabs */}
                <div className="flex justify-center gap-3 mb-6 flex-wrap">
                  {["coach", "quiz", "analyzer", "ecosnap"].map((tab) => (
                    <button
                      key={tab}
                      onClick={() =>
                        setActiveTab(
                          tab as "coach" | "quiz" | "analyzer" | "ecosnap"
                        )
                      }
                      className={`px-4 py-2 rounded-lg font-medium ${
                        activeTab === tab
                          ? "bg-green-600 text-white"
                          : "bg-white text-green-700 border border-green-300 hover:bg-green-100"
                      }`}
                    >
                      {tab === "coach" && "💬 Ask EcoCoach"}
                      {tab === "quiz" && "🧠 Take Eco Quiz"}
                      {tab === "analyzer" && "📷 Eco Impact Analyzer"}
                      {tab === "ecosnap" && "🎤📸 EcoSnap"}
                    </button>
                  ))}
                </div>

                {/* Tabs Content */}
                <div className="animate-fadeIn">
                  {activeTab === "coach" && <EcoCoach onEcoAction={recordCarbon} />}
                  {activeTab === "quiz" && <EcoQuiz onEcoAction={recordCarbon} />}
                  {activeTab === "analyzer" && (
                    <EcoImpactAnalyzer onEcoAction={recordCarbon} />
                  )}
                  {activeTab === "ecosnap" && (
                    <EcoSnap onEcoAction={recordCarbon} />
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CarbonTracker;

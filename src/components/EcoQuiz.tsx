import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

interface Question {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

export default function EcoQuiz() {
  const [quiz, setQuiz] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(false);

  // Fetch quiz data from backend
  const fetchQuiz = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5050/api/ecoQuiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: "sustainability" }),
      });
      const data = await res.json();
      setQuiz(data.quiz);
      setCurrentIndex(0);
      setScore(0);
      setShowResult(false);
      setSelected(null);
    } catch (err) {
      console.error("❌ Error fetching quiz:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuiz();
  }, []);

  // Handle answer selection
  const handleAnswer = (option: string) => {
    if (selected) return;
    setSelected(option);

    if (option === quiz[currentIndex].answer) {
      setScore(score + 1);
    }

    setTimeout(() => {
      if (currentIndex + 1 < quiz.length) {
        setCurrentIndex(currentIndex + 1);
        setSelected(null);
      } else {
        setShowResult(true);
        triggerConfetti();
      }
    }, 1200);
  };

  // 🎉 Confetti animation
  const triggerConfetti = () => {
    const duration = 2 * 1000;
    const end = Date.now() + duration;

    (function frame() {
      confetti({
        particleCount: 5,
        spread: 80,
        origin: { y: 0.6 },
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  };

  const handleRestart = () => {
    fetchQuiz();
  };

  if (loading) {
    return <p className="text-center text-green-600">Loading quiz...</p>;
  }

  if (quiz.length === 0) {
    return <p className="text-center text-red-600">No quiz data available.</p>;
  }

  if (showResult) {
    const percentage = Math.round((score / quiz.length) * 100);
    let message = "🌱 Keep learning, Eco Explorer!";
    if (percentage >= 80) message = "🌟 Legendary Eco Hero!";
    else if (percentage >= 60) message = "🌿 Sustainability Star!";
    else if (percentage >= 40) message = "⚡ Getting there — great effort!";

    return (
      <motion.div
        className="bg-green-50 rounded-2xl p-6 shadow-md border border-green-200 text-center"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <h2 className="text-2xl font-semibold text-green-800 mb-4">🎉 Quiz Completed!</h2>
        <p className="text-xl text-green-700 mb-2">
          You scored <strong>{score}</strong> out of {quiz.length}
        </p>
        <p className="text-lg text-green-600 mb-4">{message}</p>
        <button
          onClick={handleRestart}
          className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-all"
        >
          🔁 Play Again
        </button>
      </motion.div>
    );
  }

  const current = quiz[currentIndex];

  return (
    <motion.div
      key={currentIndex}
      className="bg-white rounded-2xl p-6 shadow-md border border-green-200 text-center"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Progress Bar */}
      <div className="w-full bg-green-100 rounded-full h-3 mb-4">
        <div
          className="bg-green-500 h-3 rounded-full transition-all"
          style={{ width: `${((currentIndex + 1) / quiz.length) * 100}%` }}
        ></div>
      </div>

      <h3 className="text-green-800 font-semibold text-lg mb-2">
        Question {currentIndex + 1} of {quiz.length}
      </h3>
      <p className="text-green-900 mb-4">{current.question}</p>

      <div className="grid grid-cols-1 gap-3">
        {current.options.map((option, idx) => {
          const isCorrect = selected === option && option === current.answer;
          const isWrong = selected === option && option !== current.answer;

          return (
            <motion.button
              key={idx}
              onClick={() => handleAnswer(option)}
              disabled={!!selected}
              className={`p-3 rounded-lg text-sm font-medium border transition-all duration-200 ${
                selected
                  ? isCorrect
                    ? "bg-green-100 border-green-500 text-green-700"
                    : isWrong
                    ? "bg-red-100 border-red-500 text-red-700"
                    : "opacity-70"
                  : "bg-white hover:bg-green-50 border-green-300 text-green-800"
              }`}
              whileHover={{ scale: selected ? 1 : 1.02 }}
            >
              {option}
            </motion.button>
          );
        })}
      </div>

      {selected && (
        <motion.p
          className="mt-3 text-sm text-gray-600 italic"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          💡 {current.explanation}
        </motion.p>
      )}
    </motion.div>
  );
}

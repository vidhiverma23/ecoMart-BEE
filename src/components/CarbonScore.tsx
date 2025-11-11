import { Leaf } from "lucide-react";

interface CarbonScoreProps {
  score: number;
  size?: "sm" | "md" | "lg";
}

const CarbonScore = ({ score, size = "md" }: CarbonScoreProps) => {
  const getColor = (score: number) => {
    if (score >= 80) return "text-accent";
    if (score >= 60) return "text-primary";
    if (score >= 40) return "text-yellow-600";
    return "text-orange-600";
  };

  const sizes = {
    sm: { text: "text-xs", icon: "h-3 w-3" },
    md: { text: "text-sm", icon: "h-4 w-4" },
    lg: { text: "text-base", icon: "h-5 w-5" },
  };

  return (
    <div className={`flex items-center gap-1 ${getColor(score)} font-semibold ${sizes[size].text}`}>
      <Leaf className={sizes[size].icon} />
      <span>{score}/100</span>
    </div>
  );
};

export default CarbonScore;
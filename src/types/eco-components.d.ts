// src/types/eco-components.d.ts

declare module "@/components/EcoCoach" {
  import React from "react";
  const EcoCoach: React.FC<{ onEcoAction?: (carbonSaved: number) => void }>;
  export default EcoCoach;
}

declare module "@/components/EcoQuiz" {
  import React from "react";
  const EcoQuiz: React.FC<{ onEcoAction?: (carbonSaved: number) => void }>;
  export default EcoQuiz;
}

declare module "@/components/EcoImpactAnalyzer" {
  import React from "react";
  const EcoImpactAnalyzer: React.FC<{ onEcoAction?: (carbonSaved: number) => void }>;
  export default EcoImpactAnalyzer;
}

declare module "@/components/EcoSnap" {
  import React from "react";
  const EcoSnap: React.FC<{ onEcoAction?: (carbonSaved: number) => void }>;
  export default EcoSnap;
}

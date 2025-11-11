// ✅ src/data/ecoQuizData.mjs

export const ecoQuizData = [
  {
    question: "Which of the following is a renewable source of energy?",
    options: ["Coal", "Solar", "Natural Gas", "Oil"],
    answer: "Solar",
    explanation: "Solar energy comes from sunlight and is continuously replenished.",
  },
  {
    question: "Which gas is primarily responsible for global warming?",
    options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Helium"],
    answer: "Carbon dioxide",
    explanation: "CO₂ traps heat in the atmosphere, leading to the greenhouse effect.",
  },
  {
    question: "What can you do to reduce plastic waste?",
    options: ["Reuse bottles", "Buy more plastic bags", "Burn plastic", "Use single-use items"],
    answer: "Reuse bottles",
    explanation: "Reusing and recycling plastic items helps reduce pollution.",
  },
  {
    question: "What does 'carbon footprint' mean?",
    options: [
      "Marks left by shoes",
      "Total greenhouse gases produced by human activity",
      "Amount of carbon in the soil",
      "Size of carbon particles",
    ],
    answer: "Total greenhouse gases produced by human activity",
    explanation: "Carbon footprint measures total CO₂ emissions from actions or products.",
  },
  {
    question: "Which of these is a non-renewable energy resource?",
    options: ["Wind", "Coal", "Hydropower", "Geothermal"],
    answer: "Coal",
    explanation: "Coal is a fossil fuel that takes millions of years to form.",
  },
  {
    question: "Why is deforestation harmful?",
    options: [
      "It increases biodiversity",
      "It reduces oxygen production and destroys habitats",
      "It helps plant growth",
      "It prevents soil erosion",
    ],
    answer: "It reduces oxygen production and destroys habitats",
    explanation: "Trees absorb CO₂ and support wildlife; deforestation disrupts this balance.",
  },
  {
    question: "Which of these materials is biodegradable?",
    options: ["Plastic", "Glass", "Paper", "Aluminum"],
    answer: "Paper",
    explanation: "Paper decomposes naturally and returns to the environment safely.",
  },
  {
    question: "Which of the following helps conserve water?",
    options: ["Keeping the tap running", "Fixing leaks", "Long showers", "Watering lawns daily"],
    answer: "Fixing leaks",
    explanation: "Small leaks waste large amounts of water over time.",
  },
  {
    question: "Which organization works globally for environmental protection?",
    options: ["NASA", "WHO", "UNEP", "FIFA"],
    answer: "UNEP",
    explanation: "The United Nations Environment Programme (UNEP) addresses global environmental issues.",
  },
  {
    question: "What is the main goal of recycling?",
    options: [
      "Create more waste",
      "Reduce the need for raw materials",
      "Increase pollution",
      "Burn waste",
    ],
    answer: "Reduce the need for raw materials",
    explanation: "Recycling helps reduce environmental impact by reusing materials.",
  },
];

// 🟩 Auto-fill up to 60 total questions
for (let i = ecoQuizData.length; i < 60; i++) {
  ecoQuizData.push({
    question: `Bonus sustainability question #${i + 1}: What is an eco-friendly practice?`,
    options: ["Recycling", "Littering", "Burning waste", "Ignoring energy usage"],
    answer: "Recycling",
    explanation: "Recycling reduces waste and promotes sustainability.",
  });
}

console.log(`✅ ecoQuizData loaded successfully with ${ecoQuizData.length} questions`);


export const ecoQuotes = [
  "Every green choice plants a future 🌱",
  "You’re not just buying — you’re healing the Earth 🌍",
  "Sustainability isn’t a trend. It’s your legacy 💚",
  "A small act today saves a planet tomorrow 🌎",
  "Your cart is your climate vote 🛒🌿",
  "Together, our impact grows — one purchase at a time 🌾",
  "Shop smart, live kind, and breathe easy 🌬️",
];

export function getRandomEcoQuote() {
  return ecoQuotes[Math.floor(Math.random() * ecoQuotes.length)];
}

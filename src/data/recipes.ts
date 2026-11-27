
export type Recipe = {
  id: string;
  name: string;
  emoji: string;
  description: string;
  difficulty: number;
  ingredients: {
    id: string;
    quantity: number;
  }[];
  xp: number;
  coins: number;
};

export const recipes: Recipe[] = [
  {
    id: "stardrop-potion",
    name: "Stardrop Potion",
    emoji: "🧪",
    description: "A shimmering potion said to hold a fragment of the night sky.",
    difficulty: 3,
    ingredients: [
      { id: "moonflower", quantity: 1 },
      { id: "glowshroom", quantity: 1 },
      { id: "crystal-shard", quantity: 1 },
    ],
    xp: 50,
    coins: 25,
  },
  {
    id: "moonberry-tart",
    name: "Moonberry Tart",
    emoji: "🥧",
    description: "A delicate tart filled with sweet moonberries.",
    difficulty: 2,
    ingredients: [
      { id: "starberry", quantity: 2 },
      { id: "moonflower", quantity: 1 },
    ],
    xp: 35,
    coins: 20,
  },
  {
    id: "herb-soup",
    name: "Enchanted Herb Soup",
    emoji: "🍲",
    description: "A comforting soup with a little woodland magic.",
    difficulty: 1,
    ingredients: [
      { id: "wild-herb", quantity: 2 },
      { id: "glowshroom", quantity: 1 },
    ],
    xp: 20,
    coins: 15,
  },
  {
    id: "sunhoney-pudding",
    name: "Sunhoney Pudding",
    emoji: "🍮",
    description: "A golden dessert with a warm, sunny sweetness.",
    difficulty: 2,
    ingredients: [
      { id: "starberry", quantity: 1 },
      { id: "wild-herb", quantity: 1 },
      { id: "crystal-shard", quantity: 1 },
    ],
    xp: 40,
    coins: 20,
  },
];

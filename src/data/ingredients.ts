
export type Ingredient = {
  id: string;
  name: string;
  emoji: string;
  description: string;
  rarity: "Common" | "Uncommon" | "Rare";
};

export const ingredients: Ingredient[] = [
  {
    id: "moonflower",
    name: "Moonflower",
    emoji: "🌼",
    description: "A flower that blooms under moonlight.",
    rarity: "Common",
  },
  {
    id: "glowshroom",
    name: "Glowshroom",
    emoji: "🍄",
    description: "A mushroom filled with magical light.",
    rarity: "Uncommon",
  },
  {
    id: "crystal-shard",
    name: "Crystal Shard",
    emoji: "💎",
    description: "A fragment of an enchanted crystal.",
    rarity: "Rare",
  },
  {
    id: "starberry",
    name: "Starberry",
    emoji: "🍓",
    description: "A sweet berry touched by starlight.",
    rarity: "Common",
  },
  {
    id: "wild-herb",
    name: "Wild Herb",
    emoji: "🌿",
    description: "A fragrant herb from the forest.",
    rarity: "Common",
  },
];

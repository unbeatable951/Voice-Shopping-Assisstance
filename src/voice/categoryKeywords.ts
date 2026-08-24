export const CATEGORY_KEYWORDS: Record<string, string[]> = {
  dairy: [
    "milk", "cheese", "yogurt", "butter", "cream", "paneer", "curd",
    "ghee", "whey", "kefir", "mozzarella", "cheddar", "ricotta", "brie",
    "lactose", "skimmed", "almond milk", "oat milk", "soy milk",
  ],
  produce: [
    "apple", "banana", "orange", "mango", "grape", "strawberry", "blueberry",
    "tomato", "potato", "onion", "garlic", "ginger", "carrot", "spinach",
    "lettuce", "broccoli", "cauliflower", "capsicum", "pepper", "cucumber",
    "zucchini", "pumpkin", "eggplant", "aubergine", "leek", "celery",
    "avocado", "lemon", "lime", "pear", "plum", "peach", "kiwi", "papaya",
    "watermelon", "melon", "pineapple", "coconut", "jackfruit", "guava",
    "corn", "peas", "beans", "asparagus", "artichoke", "radish", "beet",
  ],
  meat: [
    "chicken", "beef", "lamb", "pork", "fish", "prawn", "shrimp", "crab",
    "salmon", "tuna", "mutton", "turkey", "duck", "sausage", "bacon",
    "ham", "salami", "pepperoni", "mince", "steak", "fillet", "wings",
  ],
  eggs: ["egg", "eggs"],
  pantry: [
    "rice", "flour", "sugar", "salt", "oil", "pasta", "noodles", "oats",
    "bread", "cereals", "lentils", "dal", "chickpea", "kidney beans",
    "vinegar", "soy sauce", "ketchup", "mayonnaise", "mustard", "honey",
    "jam", "peanut butter", "nutella", "syrup", "molasses", "baking soda",
    "baking powder", "yeast", "cornstarch", "spice", "cumin", "turmeric",
    "coriander", "chilli", "oregano", "basil", "thyme", "cinnamon",
  ],
  snacks: [
    "chips", "crisps", "biscuit", "cookie", "cracker", "popcorn",
    "chocolate", "candy", "sweets", "gummy", "granola", "energy bar",
    "nuts", "almonds", "cashew", "peanuts", "pistachios", "walnuts",
    "raisins", "dried fruit", "trail mix", "pretzel",
  ],
  beverages: [
    "water", "juice", "soda", "cola", "coffee", "tea", "beer", "wine",
    "whiskey", "vodka", "rum", "gin", "lemonade", "smoothie", "shake",
    "energy drink", "sports drink", "kombucha", "sparkling",
  ],
  personal_care: [
    "soap", "shampoo", "conditioner", "toothpaste", "toothbrush",
    "lotion", "moisturiser", "deodorant", "perfume", "face wash",
    "sunscreen", "lip balm", "razor", "shaving cream", "mouthwash",
    "hand sanitizer", "cotton", "bandage", "sanitary", "tampon",
  ],
  household: [
    "detergent", "bleach", "tissue", "toilet paper", "towel", "mop",
    "broom", "garbage bag", "trash bag", "dish soap", "dishwasher",
    "laundry", "fabric softener", "air freshener", "candle", "matches",
    "batteries", "bulb", "light bulb", "cleaning", "sponge",
  ],
  bakery: [
    "bread", "roll", "bun", "bagel", "croissant", "muffin", "donut",
    "cake", "pastry", "pie", "tart", "scone", "waffle", "pancake",
  ],
  frozen: [
    "frozen", "ice cream", "gelato", "sorbet", "frozen pizza",
    "frozen meal", "frozen vegetables", "frozen fish",
  ],
};

export const CATEGORY_LABELS: Record<string, string> = {
  dairy: "🥛 Dairy",
  produce: "🥦 Produce",
  meat: "🥩 Meat & Seafood",
  eggs: "🥚 Eggs",
  pantry: "🥫 Pantry",
  snacks: "🍿 Snacks",
  beverages: "🧃 Beverages",
  personal_care: "🧴 Personal Care",
  household: "🏠 Household",
  bakery: "🍞 Bakery",
  frozen: "🧊 Frozen",
  other: "📦 Other",
};

export function detectCategory(itemLabel: string): string {
  const lower = itemLabel.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) {
      return category;
    }
  }
  return "other";
}

export function getCategoryLabel(category: string): string {
  return CATEGORY_LABELS[category] ?? CATEGORY_LABELS["other"];
}

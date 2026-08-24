import { detectCategory, getCategoryLabel } from "./categoryKeywords";
import { ParsedCommand } from "./useGeminiNLP";

// Multi-language translation map for common shopping terms
const MULTILINGUAL_ITEMS: Record<string, string> = {
  // Hindi
  "दूध": "milk",
  "अंडे": "eggs",
  "अंडा": "egg",
  "रोटी": "bread",
  "ब्रेड": "bread",
  "सेब": "apple",
  "केला": "banana",
  "केले": "bananas",
  "चावल": "rice",
  "आलू": "potatoes",
  "प्याज": "onions",
  "टमाटर": "tomatoes",
  "चाय": "tea",
  "कॉफ़ी": "coffee",
  "पानी": "water",
  "दाल": "lentils",
  "चीनी": "sugar",
  "नमक": "salt",
  "तेल": "oil",
  "साबुन": "soap",

  // Spanish
  "leche": "milk",
  "huevos": "eggs",
  "pan": "bread",
  "manzanas": "apples",
  "manzana": "apple",
  "platanos": "bananas",
  "plátanos": "bananas",
  "arroz": "rice",
  "patatas": "potatoes",
  "tomates": "tomatoes",
  "queso": "cheese",
  "agua": "water",
  "cafe": "coffee",
  "café": "coffee",

  // French
  "lait": "milk",
  "oeufs": "eggs",
  "œufs": "eggs",
  "pommes": "apples",
  "bananes": "bananas",
  "riz": "rice",
  "eau": "water",
  "fromage": "cheese",
};

// Quantity regex: matches "2 bottles", "3 kg", "5 pieces", "1.5 litres", etc.
const QUANTITY_REGEX = /^(\d+(?:\.\d+)?)\s*(kg|g|litres?|liters?|l|bottles?|cans?|packs?|boxes?|pieces?|pcs|dozen|bags?)?\s*(?:of\s+)?(.+)$/i;

export function parseLocally(transcript: string): ParsedCommand {
  const clean = transcript.trim();
  const lower = clean.toLowerCase();

  // 1. Search intent: "Find organic apples", "Search toothpaste under $5"
  if (lower.startsWith("find") || lower.startsWith("search") || lower.includes("under $") || lower.includes("under ")) {
    let query = clean.replace(/^(find|search|look for)\s+/i, "").trim();
    let maxPrice: number | undefined = undefined;

    const priceMatch = query.match(/under\s+\$?(\d+(?:\.\d+)?)/i);
    if (priceMatch) {
      maxPrice = parseFloat(priceMatch[1]);
      query = query.replace(/under\s+\$?(\d+(?:\.\d+)?)/i, "").trim();
    }

    return {
      action: "search",
      searchQuery: query || clean,
      maxPrice,
      spokenResponse: maxPrice
        ? `Searching for "${query}" under $${maxPrice}.`
        : `Searching for "${query}".`,
    };
  }

  // 2. Navigation / List management: "Go home", "Back to lists", "Create new list..."
  if (lower.includes("go back") || lower.includes("back to list") || lower.includes("go home") || lower.includes("home page")) {
    return {
      action: "navigate",
      spokenResponse: "Returning to shopping lists overview.",
    };
  }

  if (lower.startsWith("create") || lower.startsWith("new list") || lower.startsWith("make a list")) {
    const nameMatch = clean.replace(/^(create|new list|make a list|make list|create a list called|create list)\s+/i, "").replace(/list$/i, "").trim();
    const listName = nameMatch || "New Shopping List";
    return {
      action: "create_list",
      listName,
      spokenResponse: `Created new list "${listName}".`,
    };
  }

  if (lower.startsWith("open ") || lower.startsWith("go to list ")) {
    const listName = clean.replace(/^(open|go to list|open list)\s+/i, "").trim();
    return {
      action: "open_list",
      listName,
      spokenResponse: `Opening "${listName}".`,
    };
  }

  // 3. Remove / Delete: "Remove milk", "Delete apples", "Take off bread"
  const removePrefixes = [
    "remove", "delete", "take off", "drop", "get rid of", "clear",
    "हटाएं", "हटाओ", "निकालो", "eliminar", "quitar", "supprimer"
  ];
  for (const prefix of removePrefixes) {
    if (lower.startsWith(prefix)) {
      let target = clean.slice(prefix.length).replace(/^(from my list|from the list|from list)?/i, "").replace(/(from my list|from the list|from list)$/i, "").trim();
      if (target) {
        // Multilingual check
        target = MULTILINGUAL_ITEMS[target.toLowerCase()] || target;
        return {
          action: "remove",
          item: target,
          spokenResponse: `Removed "${target}" from your shopping list.`,
        };
      }
    }
  }

  // 4. Update / Rename: "Change milk to almond milk", "Update apples to green apples"
  const updateMatch = clean.match(/^(?:change|update|rename)\s+(.+?)\s+to\s+(.+)$/i);
  if (updateMatch) {
    const oldItem = updateMatch[1].trim();
    const newItem = updateMatch[2].trim();
    return {
      action: "update",
      item: oldItem,
      newName: newItem,
      spokenResponse: `Updated "${oldItem}" to "${newItem}".`,
    };
  }

  // 5. Add Items: handles "Add X", "I need X", "I want to buy X", "Put X on list", or JUST saying "juice boxes"
  let itemString = clean;

  // Strip common command phrases
  const addPatterns = [
    /^(?:please\s+)?(?:add|put|buy|i need|i want|i'd like|get|pick up|i want to buy|can you add|could you add)\s+/i,
    /^(?:कृपया\s+)?(?:जोड़ें|खरीदना है|डालो|लाओ)\s+/i,
    /^(?:por favor\s+)?(?:añadir|agregar|comprar|necesito)\s+/i,
    /^(?:s'il vous plaît\s+)?(?:ajouter|acheter|j'ai besoin de)\s+/i,
  ];

  for (const pat of addPatterns) {
    itemString = itemString.replace(pat, "");
  }

  // Strip trailing "to my list", "on the list", "in the cart", etc.
  itemString = itemString
    .replace(/(?:to|on|in)\s+(?:my|the)?\s*(?:shopping\s*)?(?:list|cart)$/i, "")
    .replace(/(?:जोड़ें|डालें|लाएं)$/i, "")
    .trim();

  if (!itemString) itemString = clean;

  // Check quantity and unit extraction: e.g. "3 bottles of water", "2kg potatoes", "5 apples"
  let quantity: number | undefined = undefined;
  let unit: string | undefined = undefined;
  let finalItemName = itemString;

  const qtyMatch = itemString.match(QUANTITY_REGEX);
  if (qtyMatch) {
    quantity = parseFloat(qtyMatch[1]);
    unit = qtyMatch[2] || undefined;
    finalItemName = qtyMatch[3].trim();
  } else {
    // Check leading number without unit: e.g. "5 oranges"
    const simpleNumMatch = itemString.match(/^(\d+)\s+(.+)$/);
    if (simpleNumMatch) {
      quantity = parseInt(simpleNumMatch[1], 10);
      finalItemName = simpleNumMatch[2].trim();
    }
  }

  // Multilingual mapping
  const lowerItem = finalItemName.toLowerCase();
  if (MULTILINGUAL_ITEMS[lowerItem]) {
    finalItemName = MULTILINGUAL_ITEMS[lowerItem];
  }

  const category = detectCategory(finalItemName);
  const catLabel = getCategoryLabel(category);

  const qtyText = quantity ? `${quantity}${unit ? ` ${unit}` : ""} ` : "";
  const spokenResponse = `Added ${qtyText}${finalItemName} to ${catLabel}.`;

  return {
    action: "add",
    item: finalItemName,
    quantity,
    unit,
    category,
    spokenResponse,
  };
}

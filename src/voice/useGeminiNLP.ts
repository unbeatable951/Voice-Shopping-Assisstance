import { detectCategory } from "./categoryKeywords";
import { parseLocally } from "./localNLP";

export interface ParsedCommand {
  action:
    | "add"
    | "remove"
    | "update"
    | "search"
    | "navigate"
    | "create_list"
    | "open_list"
    | "check"
    | "uncheck"
    | "unknown";
  item?: string;
  quantity?: number;
  unit?: string;
  category?: string;
  newName?: string;
  searchQuery?: string;
  maxPrice?: number;
  listName?: string;
  spokenResponse: string;
  suggestions?: string[];
}

interface GeminiResponse {
  candidates?: Array<{
    content?: { parts?: Array<{ text: string }> };
  }>;
}

const SEASONAL_CONTEXT = (() => {
  const month = new Date().getMonth();
  const seasons: Record<number, string> = {
    0: "winter — suggest warm drinks, soups, root vegetables",
    1: "late winter — suggest citrus, comfort foods",
    2: "spring — suggest fresh greens, strawberries, peas",
    3: "spring — suggest asparagus, spring onions, fresh herbs",
    4: "early summer — suggest berries, salads, grilling items",
    5: "summer — suggest fruits, ice cream, cold drinks, barbecue",
    6: "peak summer — suggest watermelon, mangoes, cold beverages",
    7: "late summer/back-to-school — suggest quick meals, snacks, juices",
    8: "early autumn — suggest apples, pears, pumpkins",
    9: "autumn — suggest squash, warming spices, stews",
    10: "late autumn — suggest comfort foods, baking items",
    11: "winter/holiday — suggest festive items, baking, warm drinks",
  };
  return seasons[month] || seasons[7];
})();

export async function parseVoiceCommand(
  transcript: string,
  currentListItems: string[],
  apiKey: string
): Promise<ParsedCommand> {
  // Always compute the high-accuracy local parse first
  const localResult = parseLocally(transcript);

  // If no Gemini key or invalid key format, return localResult immediately
  if (!apiKey || !apiKey.startsWith("AIzaSy")) {
    return localResult;
  }

  const prompt = `You are VoiceCart AI, a smart multilingual shopping assistant.
The user said (in any language): "${transcript}"

Current shopping list items: ${currentListItems.length > 0 ? currentListItems.join(", ") : "empty list"}
Current season context: ${SEASONAL_CONTEXT}

Parse the command and respond ONLY with a JSON object (no markdown, no explanation):
{
  "action": one of ["add","remove","update","search","navigate","create_list","open_list","check","uncheck","unknown"],
  "item": "item name in English" (if action is add/remove/update/check/uncheck),
  "quantity": number (e.g. 3 if user said "3 bottles"),
  "unit": "unit string" (e.g. "bottles", "kg", "pcs" — null if not specified),
  "category": "category" (one of: dairy,produce,meat,eggs,pantry,snacks,beverages,personal_care,household,bakery,frozen,other),
  "newName": "new name" (only for update action),
  "searchQuery": "search query" (only for search action),
  "maxPrice": number or null (price limit if user says "under $X"),
  "listName": "list name" (for create_list or open_list),
  "spokenResponse": "A brief, friendly spoken response in the SAME LANGUAGE the user spoke (1-2 sentences)",
  "suggestions": ["suggestion1","suggestion2","suggestion3"]
}

Rules:
- Understand varied phrases: "I need X", "Add X", "Buy X", "Put X on my list", "Remove X", "Take off X", "Find X under $Y", or just saying an item like "juice boxes"
- For multilingual: respond in user's language for spokenResponse, but use English for item
- Extract quantities: "3 bottles of water" -> item:"water", quantity:3, unit:"bottles"`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 512,
          },
        }),
      }
    );

    clearTimeout(timeoutId);

    if (!response.ok) {
      // Gracefully fall back to local parsing
      return localResult;
    }

    const data: GeminiResponse = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    const jsonText = rawText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const parsed = JSON.parse(jsonText) as ParsedCommand;

    if (parsed.item && (!parsed.category || parsed.category === "other")) {
      parsed.category = detectCategory(parsed.item);
    }

    return parsed;
  } catch (err) {
    console.warn("Gemini NLP fetch failed, using local parser fallback:", err);
    return localResult;
  }
}

export async function getSmartSuggestions(
  listItems: string[],
  apiKey: string
): Promise<string[]> {
  if (!apiKey || !apiKey.startsWith("AIzaSy") || listItems.length === 0) {
    return getSeasonalDefaults();
  }

  const prompt = `You are a smart shopping assistant.
Current shopping list: ${listItems.join(", ")}
Season: ${SEASONAL_CONTEXT}

Suggest 6 items the user might want to buy based on their current list and the season.
Respond ONLY with a JSON array of strings, e.g.: ["item1","item2","item3","item4","item5","item6"]
Keep items practical and commonly purchased together. No duplicates with existing list.`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 200 },
        }),
      }
    );

    clearTimeout(timeoutId);

    if (!response.ok) return getSeasonalDefaults();

    const data: GeminiResponse = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "[]";
    const jsonText = rawText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    return JSON.parse(jsonText) as string[];
  } catch {
    return getSeasonalDefaults();
  }
}

function getSeasonalDefaults(): string[] {
  const month = new Date().getMonth();
  const defaults: Record<number, string[]> = {
    0: ["Hot chocolate", "Soup stock", "Oranges", "Ginger", "Honey", "Green tea"],
    1: ["Lemons", "Vitamin C", "Oats", "Apples", "Cinnamon", "Almonds"],
    2: ["Strawberries", "Asparagus", "Fresh herbs", "Peas", "Mint", "Greek yogurt"],
    3: ["Spring onions", "Radishes", "Peas", "Yogurt", "Fresh salad", "Olive oil"],
    4: ["Berries", "Ice cream", "Salad greens", "Tomatoes", "Grilling meat", "Lemonade"],
    5: ["Watermelon", "Cold drinks", "Ice cream", "Barbecue sauce", "Salad", "Corn"],
    6: ["Mangoes", "Coconut water", "Cold brew coffee", "Gazpacho", "Sunscreen", "Peaches"],
    7: ["Juice boxes", "Granola bars", "Yogurt pouches", "Whole wheat bread", "Peanut butter", "Fresh apples"],
    8: ["Apples", "Pumpkin", "Cinnamon", "Hot cider", "Root vegetables", "Maple syrup"],
    9: ["Butternut squash", "Cloves", "Cranberries", "Sweet potatoes", "Chestnuts", "Nutmeg"],
    10: ["Baking supplies", "Vanilla", "Pecans", "Maple syrup", "Warm spices", "Hot cocoa"],
    11: ["Eggnog", "Holiday cookies", "Hot cocoa", "Peppermint", "Mulled wine spices", "Butter"],
  };
  return defaults[month] ?? defaults[7];
}

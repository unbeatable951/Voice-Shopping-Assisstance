import * as React from "react";
import { X, Search, Filter, Plus } from "lucide-react";

interface SearchResult {
  name: string;
  category: string;
  estimatedPrice: string;
  emoji: string;
}

interface SearchOverlayProps {
  query: string;
  onClose: () => void;
  onAddItem: (item: string, category: string) => void;
}

const PRICE_FILTERS = ["Any price", "Under $2", "$2–$5", "$5–$10", "Over $10"];

const MOCK_DATABASE: SearchResult[] = [
  { name: "Organic Whole Milk", category: "dairy", estimatedPrice: "$3.99", emoji: "🥛" },
  { name: "Almond Milk", category: "dairy", estimatedPrice: "$4.49", emoji: "🥛" },
  { name: "Organic Apples (1kg)", category: "produce", estimatedPrice: "$4.99", emoji: "🍎" },
  { name: "Baby Spinach", category: "produce", estimatedPrice: "$2.99", emoji: "🥬" },
  { name: "Colgate Toothpaste", category: "personal_care", estimatedPrice: "$2.49", emoji: "🦷" },
  { name: "Dove Soap Bar (3pk)", category: "personal_care", estimatedPrice: "$4.99", emoji: "🧼" },
  { name: "Sparkling Water (6pk)", category: "beverages", estimatedPrice: "$3.99", emoji: "💧" },
  { name: "Free Range Eggs (12)", category: "eggs", estimatedPrice: "$3.49", emoji: "🥚" },
  { name: "Whole Wheat Bread", category: "bakery", estimatedPrice: "$2.99", emoji: "🍞" },
  { name: "Greek Yogurt", category: "dairy", estimatedPrice: "$1.99", emoji: "🥣" },
  { name: "Cheddar Cheese Block", category: "dairy", estimatedPrice: "$5.99", emoji: "🧀" },
  { name: "Cherry Tomatoes", category: "produce", estimatedPrice: "$2.49", emoji: "🍅" },
  { name: "Chicken Breast (1kg)", category: "meat", estimatedPrice: "$7.99", emoji: "🍗" },
  { name: "Pasta (500g)", category: "pantry", estimatedPrice: "$1.49", emoji: "🍝" },
  { name: "Olive Oil (500ml)", category: "pantry", estimatedPrice: "$6.99", emoji: "🫙" },
  { name: "Orange Juice (1L)", category: "beverages", estimatedPrice: "$3.49", emoji: "🍊" },
  { name: "Dark Chocolate Bar", category: "snacks", estimatedPrice: "$2.99", emoji: "🍫" },
  { name: "Mixed Nuts (200g)", category: "snacks", estimatedPrice: "$4.99", emoji: "🥜" },
  { name: "Laundry Detergent", category: "household", estimatedPrice: "$8.99", emoji: "🧺" },
  { name: "Dish Soap", category: "household", estimatedPrice: "$1.99", emoji: "🫧" },
];

function parsePriceFilter(filter: string): [number, number] {
  if (filter === "Under $2") return [0, 2];
  if (filter === "$2–$5") return [2, 5];
  if (filter === "$5–$10") return [5, 10];
  if (filter === "Over $10") return [10, Infinity];
  return [0, Infinity];
}

export const SearchOverlay: React.FC<SearchOverlayProps> = ({
  query,
  onClose,
  onAddItem,
}) => {
  const [searchText, setSearchText] = React.useState(query);
  const [priceFilter, setPriceFilter] = React.useState("Any price");

  const [min, max] = parsePriceFilter(priceFilter);

  const results = MOCK_DATABASE.filter((item) => {
    const matchesSearch =
      !searchText ||
      item.name.toLowerCase().includes(searchText.toLowerCase()) ||
      item.category.includes(searchText.toLowerCase());
    const price = parseFloat(item.estimatedPrice.replace(/[^0-9.]/g, ""));
    const matchesPrice = price >= min && price <= max;
    return matchesSearch && matchesPrice;
  });

  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xl flex items-start justify-center p-4 sm:p-6 overflow-y-auto"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-xl bg-slate-900/95 border border-white/10 rounded-3xl p-6 shadow-2xl mt-12 animate-fadeIn">
        {/* Search Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-white/10">
          <div className="flex-1 flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-4 py-3">
            <Search className="w-5 h-5 text-emerald-400" />
            <input
              className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search products, groceries, brands..."
              autoFocus
            />
          </div>
          <button
            className="w-11 h-11 rounded-2xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors"
            onClick={onClose}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Price Filters */}
        <div className="flex items-center gap-2 py-4 border-b border-white/5 flex-wrap">
          <Filter className="w-4 h-4 text-slate-500 mr-1" />
          <span className="text-xs text-slate-400 font-medium">Price:</span>
          {PRICE_FILTERS.map((f) => (
            <button
              key={f}
              className={`text-xs px-3 py-1.5 rounded-full transition-all ${
                priceFilter === f
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold"
                  : "bg-white/5 text-slate-400 hover:text-slate-200 border border-white/5"
              }`}
              onClick={() => setPriceFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Search Results List */}
        <div className="mt-4 max-h-[380px] overflow-y-auto space-y-2 pr-1">
          {results.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <p className="text-sm font-medium">No products found for "{searchText}"</p>
              <p className="text-xs mt-1">Try searching for apples, milk, bread, or coffee</p>
            </div>
          ) : (
            results.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.025] hover:bg-white/[0.06] border border-white/5 transition-all"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{item.emoji}</span>
                  <div>
                    <div className="text-sm font-bold text-white">{item.name}</div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span className="font-mono text-emerald-400 font-semibold">{item.estimatedPrice}</span>
                      <span>•</span>
                      <span className="capitalize">{item.category}</span>
                    </div>
                  </div>
                </div>

                <button
                  className="btn-primary py-1.5 px-3 text-xs"
                  onClick={() => {
                    onAddItem(item.name, item.category);
                    onClose();
                  }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

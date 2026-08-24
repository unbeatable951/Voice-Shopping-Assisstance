import * as React from "react";
import { getSmartSuggestions } from "../voice/useGeminiNLP";
import { detectCategory, getCategoryLabel } from "../voice/categoryKeywords";
import { Sparkles, Plus, RefreshCw, X } from "lucide-react";

interface SmartSuggestionsProps {
  listItems: string[];
  onAddItem: (item: string, category: string) => void;
}

export const SmartSuggestions: React.FC<SmartSuggestionsProps> = ({
  listItems,
  onAddItem,
}) => {
  const [suggestions, setSuggestions] = React.useState<string[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [dismissed, setDismissed] = React.useState<Set<string>>(new Set());
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string;

  const loadSuggestions = React.useCallback(async () => {
    setLoading(true);
    const result = await getSmartSuggestions(listItems, apiKey);
    setSuggestions(result.filter((s) => !listItems.includes(s)));
    setDismissed(new Set());
    setLoading(false);
  }, [listItems, apiKey]);

  React.useEffect(() => {
    loadSuggestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visible = suggestions.filter((s) => !dismissed.has(s));

  if (loading) {
    return (
      <div className="my-6 p-4 rounded-2xl bg-slate-900/40 border border-white/5">
        <div className="flex items-center gap-2 mb-3 text-xs font-semibold text-emerald-400">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Smart AI Recommendations</span>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="min-w-[140px] h-20 skeleton rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (visible.length === 0) return null;

  return (
    <div className="my-6 p-4 rounded-2xl bg-slate-900/60 border border-emerald-500/20 shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Seasonal & Smart Recommendations</span>
        </div>
        <button
          className="w-6 h-6 rounded-md flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          onClick={loadSuggestions}
          title="Refresh recommendations"
        >
          <RefreshCw className="w-3 h-3" />
        </button>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-none">
        {visible.map((item) => {
          const cat = detectCategory(item);
          const catLabel = getCategoryLabel(cat);
          const [emoji] = catLabel.split(" ");
          return (
            <div
              key={item}
              className="min-w-[150px] p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/5 hover:border-emerald-500/30 transition-all flex flex-col justify-between"
            >
              <div className="flex items-start justify-between">
                <span className="text-xl">{emoji}</span>
                <button
                  className="text-slate-500 hover:text-slate-300 text-xs"
                  onClick={() => setDismissed((prev) => new Set([...prev, item]))}
                  title="Dismiss"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>

              <div className="my-1.5">
                <div className="text-xs font-bold text-white truncate">{item}</div>
                <div className="text-[10px] text-emerald-400/80 truncate">
                  {catLabel.split(" ").slice(1).join(" ")}
                </div>
              </div>

              <button
                className="w-full py-1 px-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors"
                onClick={() => {
                  onAddItem(item, cat);
                  setDismissed((prev) => new Set([...prev, item]));
                }}
              >
                <Plus className="w-3 h-3" />
                Add
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

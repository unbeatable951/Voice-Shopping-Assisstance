import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { routes } from "../app/routes";
import { useState } from "react";
import { Plus, ShoppingBag, CheckCircle2, ListTodo, Sparkles, Mic, Trash2, ArrowRight } from "lucide-react";
import { SmartSuggestions } from "../components/SmartSuggestions";
import { useVoice } from "../voice/VoiceContext";
import { RibbonWaveCanvas } from "../components/RibbonWaveCanvas";

export default function ShoppingListsOverviewRoute() {
  const lists = useQuery(api.shoppingLists.queries.getAllWithSomeItems);
  const createList = useMutation(api.shoppingLists.mutations.create);
  const removeList = useMutation(api.shoppingLists.mutations.remove);
  const addItem = useMutation(api.shoppingListItems.mutations.add);

  const { isListening, startListening, addToast } = useVoice();
  const [isCreating, setIsCreating] = useState(false);
  const [newListName, setNewListName] = useState("");

  if (lists === undefined) {
    return (
      <div className="overview-page">
        <div className="overview-hero">
          <div className="skeleton w-64 h-10 mx-auto mb-4" />
          <div className="skeleton w-80 h-5 mx-auto" />
        </div>
        <div className="lists-grid">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="glass-card p-6 h-48 skeleton" />
          ))}
        </div>
      </div>
    );
  }

  // Calculate statistics
  const totalLists = lists.length;
  const totalItems = lists.reduce((acc, l) => acc + l.items.length, 0);
  const completedItems = lists.reduce(
    (acc, l) => acc + l.items.filter((i) => i.completed).length,
    0
  );

  // Collect all unique item labels across all lists for smart suggestions
  const allItemLabels = Array.from(
    new Set(lists.flatMap((l) => l.items.map((i) => i.label)))
  );

  const handleAddSuggestion = async (item: string, category: string) => {
    let targetListId = lists[0]?._id;
    if (!targetListId) {
      targetListId = await createList({ name: "My Shopping List" });
    }
    await addItem({
      listId: targetListId,
      label: item,
      category,
    });
    addToast("add", `Added "${item}" to ${lists[0]?.name || "list"}`);
  };

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newListName.trim()) {
      const id = await createList({ name: newListName.trim() });
      setNewListName("");
      setIsCreating(false);
      routes.list({ id }).push();
    }
  };

  const handleDeleteList = async (e: React.MouseEvent, id: any, name: string) => {
    e.stopPropagation();
    if (confirm(`Delete list "${name}"?`)) {
      await removeList({ id });
      addToast("remove", `Deleted list "${name}"`);
    }
  };

  return (
    <div className="overview-page">
      {/* Hero Section with Generative Ribbon Visualizer */}
      <section className="relative overflow-hidden rounded-3xl p-8 mb-10 border border-white/10 bg-gradient-to-b from-slate-900/90 via-slate-950/95 to-slate-950 shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="text-left max-w-lg">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-4">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Voice-First AI Shopping Assistant
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-3">
              Voice Recognition
            </h1>
            <p className="text-slate-400 text-sm sm:text-base leading-relaxed mb-6">
              Save time with instant speech transcription, auto-categorization, and smart seasonal recommendations.
            </p>

            {/* Quick Action Pill */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={startListening}
                className="btn-primary"
              >
                <Mic className="w-4 h-4" />
                <span>{isListening ? "Listening..." : "Tap to Speak"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setIsCreating(true)}
                className="btn-ghost"
              >
                <Plus className="w-4 h-4" />
                New List
              </button>
            </div>
          </div>

          {/* Glowing Ribbon Visualizer Preview */}
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 bg-emerald-500/10 filter blur-3xl rounded-full pointer-events-none" />
            <RibbonWaveCanvas
              mode="circular"
              isListening={isListening}
              width={240}
              height={240}
            />
          </div>
        </div>

        {/* Suggested Voice Prompts */}
        <div className="relative z-10 mt-8 pt-6 border-t border-white/5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
            Try Speaking:
          </span>
          {[
            "Add 2 bottles of milk",
            "Buy fresh apples and bread",
            "Search olive oil under $10",
            "Check off cheese",
          ].map((prompt, idx) => (
            <button
              key={idx}
              onClick={startListening}
              className="text-xs px-3 py-1 rounded-full bg-white/5 hover:bg-emerald-500/10 text-slate-300 hover:text-emerald-300 border border-white/10 hover:border-emerald-500/30 transition-all cursor-pointer"
            >
              "{prompt}"
            </button>
          ))}
        </div>
      </section>

      {/* Overview Stats */}
      <div className="flex items-center justify-center gap-4 mb-8 flex-wrap">
        <div className="stat-pill">
          <ListTodo className="w-4 h-4 text-emerald-400" />
          <span>
            <strong className="text-white">{totalLists}</strong> {totalLists === 1 ? "Active List" : "Active Lists"}
          </span>
        </div>
        <div className="stat-pill">
          <ShoppingBag className="w-4 h-4 text-cyan-400" />
          <span>
            <strong className="text-white">{totalItems}</strong> Total Items
          </span>
        </div>
        <div className="stat-pill">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>
            <strong className="text-white">{completedItems}</strong> Checked Off
          </span>
        </div>
      </div>

      {/* Smart Seasonal Recommendations Strip */}
      <SmartSuggestions
        listItems={allItemLabels}
        onAddItem={handleAddSuggestion}
      />

      {/* Lists Section Header */}
      <div className="flex items-center justify-between mb-6 mt-8">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <ShoppingBag className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">My Shopping Lists</h2>
            <p className="text-xs text-slate-400">Tap to open and manage items</p>
          </div>
        </div>

        {!isCreating && (
          <button
            onClick={() => setIsCreating(true)}
            className="btn-ghost text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            Create List
          </button>
        )}
      </div>

      {/* Create List Form Modal / Inline */}
      {isCreating && (
        <form onSubmit={handleCreateList} className="p-4 mb-6 rounded-2xl bg-slate-900/90 border border-emerald-500/30 shadow-xl flex gap-2">
          <input
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
            value={newListName}
            onChange={(e) => setNewListName(e.target.value)}
            placeholder="Enter list name (e.g. Grocery Run, Weekend BBQ)..."
            autoFocus
          />
          <button type="submit" className="btn-primary">
            Create
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              setIsCreating(false);
              setNewListName("");
            }}
          >
            Cancel
          </button>
        </form>
      )}

      {/* Lists Grid */}
      <div className="lists-grid">
        {lists.map((list) => {
          const completedCount = list.items.filter((i) => i.completed).length;
          const progressPercent = list.items.length > 0 ? Math.round((completedCount / list.items.length) * 100) : 0;

          return (
            <div
              key={list._id}
              onClick={() => routes.list({ id: list._id }).push()}
              className="glass-card p-5 cursor-pointer group hover:scale-[1.01] transition-all"
            >
              {/* Card Header */}
              <div className="flex items-center justify-between pb-3 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-lg">
                    🛒
                  </div>
                  <div>
                    <h3 className="font-bold text-white group-hover:text-emerald-400 transition-colors">
                      {list.name}
                    </h3>
                    <span className="text-[11px] text-slate-400">
                      {completedCount} of {list.items.length} completed ({progressPercent}%)
                    </span>
                  </div>
                </div>

                <button
                  className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors opacity-0 group-hover:opacity-100"
                  onClick={(e) => handleDeleteList(e, list._id, list.name)}
                  title="Delete list"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Progress Bar */}
              <div className="mt-3 progress-track">
                <div
                  className="progress-bar"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {/* Items Preview */}
              <div className="mt-4 space-y-1.5">
                {list.items.slice(0, 4).map((item) => (
                  <div
                    key={item._id}
                    className="flex items-center justify-between text-xs py-1 px-2 rounded-lg bg-white/[0.02]"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          item.completed ? "bg-emerald-400" : "bg-slate-600"
                        }`}
                      />
                      <span
                        className={`truncate ${
                          item.completed ? "line-through text-slate-500" : "text-slate-300"
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>

                    {(item.quantity || item.unit) && (
                      <span className="qty-badge text-[10px] ml-2">
                        {item.quantity && `×${item.quantity}`} {item.unit || ""}
                      </span>
                    )}
                  </div>
                ))}

                {list.items.length > 4 && (
                  <div className="text-[11px] text-emerald-400/80 pt-1 font-medium">
                    +{list.items.length - 4} more items...
                  </div>
                )}

                {list.items.length === 0 && (
                  <div className="text-slate-500 text-xs italic py-2 text-center">
                    No items yet. Tap mic to add!
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {lists.length === 0 && !isCreating && (
          <div className="col-span-full py-16 text-center rounded-3xl border border-white/5 bg-slate-900/40 p-8">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-2xl mx-auto mb-4">
              🎙️
            </div>
            <h3 className="text-lg font-bold text-white mb-2">No Shopping Lists Yet</h3>
            <p className="text-xs sm:text-sm text-slate-400 mb-6 max-w-sm mx-auto">
              Create your first list or tap the microphone and say "Create grocery list" to start.
            </p>
            <button
              onClick={() => setIsCreating(true)}
              className="btn-primary mx-auto"
            >
              <Plus className="w-4 h-4" />
              Create First List
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

import { useState, useRef, useEffect, useMemo } from "react";
import { ArrowLeft, Trash2, Edit2, Plus, Search, Sparkles, CheckCircle2, ChevronRight } from "lucide-react";
import { routes } from "../app/routes";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "convex/_generated/dataModel";
import { CategoryGroup } from "../components/CategoryGroup";
import { SmartSuggestions } from "../components/SmartSuggestions";
import { detectCategory } from "../voice/categoryKeywords";
import { useVoice } from "../voice/VoiceContext";

interface ShoppingListProps {
  id: string;
}

export default function ShoppingListRoute({ id }: ShoppingListProps) {
  const listId = id as Id<"shoppingLists">;
  const list = useQuery(api.shoppingLists.queries.findByIdAndAllItems, {
    id: listId,
  });

  const updateListName = useMutation(api.shoppingLists.mutations.updateName);
  const addItem = useMutation(api.shoppingListItems.mutations.add);
  const updateItem = useMutation(api.shoppingListItems.mutations.update);
  const removeItem = useMutation(api.shoppingListItems.mutations.remove);
  const removeList = useMutation(api.shoppingLists.mutations.remove);

  const { setSearchQuery, addToast } = useVoice();

  const [newItemName, setNewItemName] = useState("");
  const [newItemQty, setNewItemQty] = useState("");
  const [newItemUnit, setNewItemUnit] = useState("");
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleText, setTitleText] = useState("");
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (list) {
      setTitleText(list.name);
    }
  }, [list]);

  useEffect(() => {
    if (isEditingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
    }
  }, [isEditingTitle]);

  if (list === undefined) {
    return (
      <div className="list-page">
        <div className="skeleton w-32 h-8 mb-6" />
        <div className="skeleton w-64 h-10 mb-4" />
        <div className="skeleton w-full h-12 mb-6" />
        <div className="space-y-4">
          <div className="skeleton w-full h-32" />
          <div className="skeleton w-full h-32" />
        </div>
      </div>
    );
  }

  if (list === null) {
    return (
      <div className="list-page text-center py-20">
        <h2 className="text-xl font-bold text-slate-300 mb-4">List not found</h2>
        <button className="btn-primary" onClick={() => routes.home().push()}>
          Back to Overview
        </button>
      </div>
    );
  }

  // Group items by category
  const groupedItems = list.items.reduce<Record<string, typeof list.items>>((acc, item) => {
    const cat = item.category || detectCategory(item.label);
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});

  // Progress metrics
  const totalCount = list.items.length;
  const completedCount = list.items.filter((i) => i.completed).length;
  const percentComplete = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleSaveTitle = () => {
    if (titleText.trim() && list) {
      updateListName({ id: list._id, name: titleText.trim() });
    }
    setIsEditingTitle(false);
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    const cat = detectCategory(newItemName.trim());
    const qty = newItemQty ? parseFloat(newItemQty) : undefined;

    addItem({
      listId: list._id,
      label: newItemName.trim(),
      category: cat,
      quantity: qty,
      unit: newItemUnit.trim() || undefined,
    });

    addToast("add", `Added "${newItemName.trim()}"`);
    setNewItemName("");
    setNewItemQty("");
    setNewItemUnit("");
  };

  const handleAddSuggestion = (itemLabel: string, category: string) => {
    addItem({
      listId: list._id,
      label: itemLabel,
      category,
    });
    addToast("add", `Added "${itemLabel}"`);
  };

  const handleDeleteList = async () => {
    if (confirm(`Are you sure you want to delete "${list.name}"?`)) {
      await removeList({ id: list._id });
      addToast("remove", `Deleted list "${list.name}"`);
      routes.home().push();
    }
  };

  return (
    <div className="list-page">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between mb-6">
        <button
          className="btn-ghost text-xs"
          onClick={() => routes.home().push()}
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Lists
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSearchQuery("")}
            className="btn-ghost text-xs flex items-center gap-1.5"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search & Add</span>
          </button>
          <button
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-rose-400 bg-white/5 hover:bg-rose-500/10 transition-colors"
            onClick={handleDeleteList}
            title="Delete list"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* List Header Card with Title & Progress */}
      <div className="list-header-card mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1">
            {isEditingTitle ? (
              <input
                ref={titleInputRef}
                value={titleText}
                onChange={(e) => setTitleText(e.target.value)}
                onBlur={handleSaveTitle}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSaveTitle();
                  if (e.key === "Escape") setIsEditingTitle(false);
                }}
                className="w-full text-2xl font-bold bg-white/5 border border-emerald-500/40 rounded-xl px-3 py-1 text-white focus:outline-none"
              />
            ) : (
              <div
                className="flex items-center gap-2 cursor-pointer group"
                onClick={() => setIsEditingTitle(true)}
              >
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight group-hover:text-emerald-400 transition-colors">
                  {list.name}
                </h1>
                <Edit2 className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition-colors" />
              </div>
            )}
            <p className="text-xs text-slate-400 mt-1">
              Organized automatically by AI categories • Real-time synced
            </p>
          </div>

          {/* Progress Percentage Badge */}
          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-xs text-slate-400 block">Completion</span>
              <span className="text-sm font-bold text-emerald-400 font-mono">
                {completedCount}/{totalCount} ({percentComplete}%)
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold text-sm">
              {percentComplete}%
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-5 progress-track">
          <div
            className="progress-bar"
            style={{ width: `${percentComplete}%` }}
          />
        </div>
      </div>

      {/* Add Item Form Bar */}
      <form
        onSubmit={handleAddItem}
        className="p-2.5 rounded-2xl bg-slate-900/80 border border-white/10 shadow-lg flex flex-wrap sm:flex-nowrap gap-2 mb-6"
      >
        <input
          className="flex-1 bg-white/5 border border-white/5 rounded-xl px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400/50"
          value={newItemName}
          onChange={(e) => setNewItemName(e.target.value)}
          placeholder="Add item (e.g. Oat Milk, Greek Yogurt, Avocado)..."
        />
        <input
          className="w-20 bg-white/5 border border-white/5 rounded-xl px-2.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400/50 text-center"
          type="number"
          step="any"
          value={newItemQty}
          onChange={(e) => setNewItemQty(e.target.value)}
          placeholder="Qty"
        />
        <input
          className="w-28 bg-white/5 border border-white/5 rounded-xl px-2.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400/50 text-center"
          value={newItemUnit}
          onChange={(e) => setNewItemUnit(e.target.value)}
          placeholder="Unit (e.g. kg)"
        />
        <button type="submit" className="btn-primary py-2 px-4">
          <Plus className="w-4 h-4" />
          <span>Add</span>
        </button>
      </form>

      {/* Smart Suggestions for this List */}
      <SmartSuggestions
        listItems={list.items.map((i) => i.label)}
        onAddItem={handleAddSuggestion}
      />

      {/* Category Grouped Items */}
      {Object.keys(groupedItems).length === 0 ? (
        <div className="text-center py-20 rounded-3xl border border-white/5 bg-slate-900/30 p-8">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-3xl mx-auto mb-4">
            🛒
          </div>
          <h3 className="text-base font-bold text-white mb-1">Your Shopping List is Empty</h3>
          <p className="text-xs text-slate-400 max-w-xs mx-auto">
            Use the input bar above or tap the microphone button below to add items with your voice.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(groupedItems).map(([category, items]) => (
            <CategoryGroup
              key={category}
              category={category}
              items={items}
              onToggleComplete={(id, completed) =>
                updateItem({ id: id as Id<"shoppingListItems">, completed })
              }
              onEdit={(id, label) =>
                updateItem({ id: id as Id<"shoppingListItems">, label })
              }
              onDelete={(id) =>
                removeItem({ id: id as Id<"shoppingListItems"> })
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

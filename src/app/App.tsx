import React from "react";
import { useRoute, routes } from "./routes";
import { VoiceProvider, useVoice } from "../voice/VoiceContext";
import VoiceControls from "../voiceControls/VoiceControls";
import ShoppingListRoute from "../shoppingLists/ShoppingList";
import ShoppingListsOverviewRoute from "../shoppingLists/ShoppingListsOverview";
import { VoiceFeedbackToast } from "../components/VoiceFeedbackToast";
import { SearchOverlay } from "../components/SearchOverlay";
import { ShoppingBag, Search, Sparkles } from "lucide-react";
import { detectCategory } from "../voice/categoryKeywords";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";

function MainContent() {
  const route = useRoute();
  const { toasts, dismissToast, searchQuery, setSearchQuery, currentListId, addToast } = useVoice();
  const addItem = useMutation(api.shoppingListItems.mutations.add);
  const createList = useMutation(api.shoppingLists.mutations.create);

  const handleAddSearchResult = async (itemName: string, category: string) => {
    let targetListId = currentListId;
    if (!targetListId) {
      targetListId = await createList({ name: "My Shopping List" });
      routes.list({ id: targetListId }).push();
    }
    await addItem({
      listId: targetListId,
      label: itemName,
      category: category || detectCategory(itemName),
    });
    addToast("add", `Added "${itemName}" to list`);
  };

  return (
    <div className="app-layout">
      {/* Top Header */}
      <header className="app-header">
        <div
          className="flex items-center gap-3 cursor-pointer group"
          onClick={() => routes.home().push()}
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
            <ShoppingBag className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <div className="app-logo flex items-center gap-2">
              <span>VoiceCart AI</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono font-medium">
                PRO
              </span>
            </div>
            <div className="app-logo-sub">Intelligent Speech Shopping</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSearchQuery("")}
            className="btn-ghost text-xs flex items-center gap-2"
          >
            <Search className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Search Items</span>
          </button>
        </div>
      </header>

      {/* Main Routed Page */}
      <main className="flex-1">
        {route.name === "home" && <ShoppingListsOverviewRoute />}
        {route.name === "list" && <ShoppingListRoute id={route.params.id} />}
      </main>

      {/* Floating Voice Controls & Immersive Modal */}
      <VoiceControls />

      {/* Real-time Toasts */}
      <VoiceFeedbackToast toasts={toasts} onDismiss={dismissToast} />

      {/* Search Overlay (Voice & Manual) */}
      {searchQuery !== null && (
        <SearchOverlay
          query={searchQuery}
          onClose={() => setSearchQuery(null)}
          onAddItem={handleAddSearchResult}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <VoiceProvider>
      <MainContent />
    </VoiceProvider>
  );
}

export default App;

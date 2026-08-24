import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import { useRoute, routes } from "../app/routes";
import { useConvex, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "convex/_generated/dataModel";
import { useVoiceEngine, VoiceState, TranscriptEntry } from "./useVoiceEngine";
import { Language, DEFAULT_LANGUAGE } from "./languageConfig";
import { ParsedCommand } from "./useGeminiNLP";
import { useToasts, Toast } from "../components/VoiceFeedbackToast";
import { detectCategory, getCategoryLabel } from "./categoryKeywords";

interface VoiceContextType {
  voiceState: VoiceState;
  language: Language;
  transcripts: TranscriptEntry[];
  interimText: string;
  isListening: boolean;
  startListening: () => void;
  stopListening: () => void;
  changeLanguage: (lang: Language) => void;
  speak: (text: string, lang: Language) => void;
  toasts: Toast[];
  addToast: (type: "add" | "remove" | "update" | "error" | "info", message: string, duration?: number) => void;
  dismissToast: (id: string) => void;
  searchQuery: string | null;
  setSearchQuery: (query: string | null) => void;
  currentListId: Id<"shoppingLists"> | null;
}

const VoiceContext = createContext<VoiceContextType | null>(null);

export const VoiceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const route = useRoute();
  const convex = useConvex();
  const { toasts, addToast, dismissToast } = useToasts();
  const [searchQuery, setSearchQuery] = useState<string | null>(null);

  const currentListId = route.name === "list" ? (route.params.id as Id<"shoppingLists">) : null;

  // Mutations
  const createList = useMutation(api.shoppingLists.mutations.create);
  const addItem = useMutation(api.shoppingListItems.mutations.add);
  const updateItem = useMutation(api.shoppingListItems.mutations.update);
  const removeItem = useMutation(api.shoppingListItems.mutations.remove);

  // Fetch current items names for context
  const [currentItemsList, setCurrentItemsList] = useState<string[]>([]);

  // Periodically or dynamically update current items when list is active
  React.useEffect(() => {
    if (!currentListId) {
      setCurrentItemsList([]);
      return;
    }
    convex
      .query(api.shoppingLists.queries.findByIdAndAllItems, { id: currentListId })
      .then((list) => {
        if (list) {
          setCurrentItemsList(list.items.map((i) => i.label));
        }
      })
      .catch(() => {});
  }, [currentListId, convex]);

  const handleCommand = useCallback(
    async (cmd: ParsedCommand, rawTranscript: string) => {
      console.log("Voice Command Received:", cmd, rawTranscript);

      try {
        if (cmd.action === "search") {
          const query = cmd.searchQuery || cmd.item || rawTranscript;
          setSearchQuery(query);
          addToast("info", `🔍 Searching: "${query}"`);
          return;
        }

        if (cmd.action === "create_list") {
          const name = cmd.listName || cmd.item || "Shopping List";
          const newId = await createList({ name });
          addToast("add", `📝 Created list "${name}"`);
          routes.list({ id: newId }).push();
          return;
        }

        if (cmd.action === "open_list") {
          if (cmd.listName) {
            const list = await convex.query(api.shoppingLists.queries.searchByName, {
              name: cmd.listName,
            });
            if (list) {
              routes.list({ id: list._id }).push();
              addToast("info", `📂 Opened "${list.name}"`);
              return;
            }
          }
          routes.home().push();
          return;
        }

        if (cmd.action === "navigate") {
          routes.home().push();
          addToast("info", "Navigated to home");
          return;
        }

        // List-specific commands (add, remove, update, check)
        let targetListId = currentListId;

        // If user is on home page and says "Add milk", find or create a default list
        if (!targetListId && (cmd.action === "add" || cmd.action === "remove" || cmd.action === "update")) {
          const allLists = await convex.query(api.shoppingLists.queries.getAllWithSomeItems);
          if (allLists && allLists.length > 0) {
            targetListId = allLists[0]._id;
            routes.list({ id: targetListId }).push();
          } else {
            targetListId = await createList({ name: "My Shopping List" });
            routes.list({ id: targetListId }).push();
          }
        }

        if (!targetListId) return;

        if (cmd.action === "add") {
          const itemLabel = cmd.item || rawTranscript.replace(/add/i, "").trim();
          if (!itemLabel) return;
          const category = cmd.category || detectCategory(itemLabel);
          const catLabel = getCategoryLabel(category);

          await addItem({
            listId: targetListId,
            label: itemLabel,
            category,
            quantity: cmd.quantity,
            unit: cmd.unit,
          });

          const qtyStr = cmd.quantity ? `${cmd.quantity} ${cmd.unit || ""} ` : "";
          addToast("add", `Added ${qtyStr}${itemLabel} to ${catLabel}`);
          return;
        }

        if (cmd.action === "remove") {
          const itemLabel = cmd.item || "";
          if (!itemLabel) return;

          const existing = await convex.query(api.shoppingListItems.queries.searchByLabel, {
            listId: targetListId,
            label: itemLabel,
          });

          if (existing) {
            await removeItem({ id: existing._id });
            addToast("remove", `Removed "${itemLabel}"`);
          } else {
            addToast("error", `Could not find "${itemLabel}"`);
          }
          return;
        }

        if (cmd.action === "update") {
          const itemLabel = cmd.item || "";
          const newName = cmd.newName || "";
          if (!itemLabel || !newName) return;

          const existing = await convex.query(api.shoppingListItems.queries.searchByLabel, {
            listId: targetListId,
            label: itemLabel,
          });

          if (existing) {
            await updateItem({
              id: existing._id,
              label: newName,
            });
            addToast("update", `Updated to "${newName}"`);
          }
          return;
        }

        if (cmd.action === "check" || cmd.action === "uncheck") {
          const itemLabel = cmd.item || "";
          if (!itemLabel) return;

          const existing = await convex.query(api.shoppingListItems.queries.searchByLabel, {
            listId: targetListId,
            label: itemLabel,
          });

          if (existing) {
            await updateItem({
              id: existing._id,
              completed: cmd.action === "check",
            });
            addToast("update", `Marked "${itemLabel}" ${cmd.action === "check" ? "done" : "pending"}`);
          }
          return;
        }

        if (cmd.spokenResponse) {
          addToast("info", cmd.spokenResponse);
        }
      } catch (err) {
        console.error("Failed to execute voice command:", err);
        addToast("error", "Failed to perform action");
      }
    },
    [currentListId, createList, addItem, updateItem, removeItem, convex, addToast]
  );

  const voiceEngine = useVoiceEngine({
    onCommand: handleCommand,
    currentListItems: currentItemsList,
  });

  const value = useMemo(
    () => ({
      ...voiceEngine,
      toasts,
      addToast,
      dismissToast,
      searchQuery,
      setSearchQuery,
      currentListId,
    }),
    [voiceEngine, toasts, addToast, dismissToast, searchQuery, currentListId]
  );

  return <VoiceContext.Provider value={value}>{children}</VoiceContext.Provider>;
};

export const useVoice = () => {
  const ctx = useContext(VoiceContext);
  if (!ctx) throw new Error("useVoice must be used within a VoiceProvider");
  return ctx;
};

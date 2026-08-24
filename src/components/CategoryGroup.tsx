import * as React from "react";
import { ChevronDown, ChevronRight, Edit2, Trash2, Check } from "lucide-react";
import { getCategoryLabel } from "../voice/categoryKeywords";

interface Item {
  _id: string;
  label: string;
  completed: boolean;
  category?: string;
  quantity?: number;
  unit?: string;
}

interface CategoryGroupProps {
  category: string;
  items: Item[];
  onToggleComplete: (id: string, completed: boolean) => void;
  onEdit: (id: string, label: string) => void;
  onDelete: (id: string) => void;
}

export const CategoryGroup: React.FC<CategoryGroupProps> = ({
  category,
  items,
  onToggleComplete,
  onEdit,
  onDelete,
}) => {
  const [collapsed, setCollapsed] = React.useState(false);
  const completedCount = items.filter((i) => i.completed).length;
  const label = getCategoryLabel(category);

  return (
    <div className="rounded-2xl border border-white/5 bg-slate-900/60 overflow-hidden shadow-lg transition-all">
      {/* Accordion Header */}
      <button
        className="w-full flex items-center justify-between p-3.5 px-4 bg-white/[0.02] hover:bg-white/[0.04] transition-colors text-left"
        onClick={() => setCollapsed((c) => !c)}
      >
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-white tracking-tight">{label}</span>
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono">
            {completedCount}/{items.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {collapsed ? (
            <ChevronRight className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </div>
      </button>

      {/* Items List */}
      {!collapsed && (
        <div className="p-2 space-y-1.5 border-t border-white/5">
          {items.map((item) => (
            <ItemRow
              key={item._id}
              item={item}
              onToggleComplete={onToggleComplete}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface ItemRowProps {
  item: Item;
  onToggleComplete: (id: string, completed: boolean) => void;
  onEdit: (id: string, label: string) => void;
  onDelete: (id: string) => void;
}

const ItemRow: React.FC<ItemRowProps> = ({ item, onToggleComplete, onEdit, onDelete }) => {
  const [isEditing, setIsEditing] = React.useState(false);
  const [editText, setEditText] = React.useState(item.label);

  const handleSave = () => {
    if (editText.trim()) {
      onEdit(item._id, editText.trim());
    }
    setIsEditing(false);
  };

  return (
    <div
      className={`flex items-center justify-between p-2.5 px-3 rounded-xl transition-all group ${
        item.completed
          ? "bg-white/[0.01] opacity-55"
          : "bg-white/[0.025] hover:bg-white/[0.05] border border-white/[0.03]"
      }`}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        {/* Custom Emerald Checkbox */}
        <button
          onClick={() => onToggleComplete(item._id, !item.completed)}
          className={`w-5 h-5 rounded-md flex items-center justify-center transition-all ${
            item.completed
              ? "bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 shadow-md shadow-emerald-500/20"
              : "border border-white/20 hover:border-emerald-400 bg-white/5"
          }`}
          aria-label={item.completed ? "Mark incomplete" : "Mark complete"}
        >
          {item.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
        </button>

        <div className="flex-1 min-w-0 flex items-center gap-2">
          {isEditing ? (
            <input
              className="w-full text-xs text-white bg-slate-950/80 border border-emerald-500/40 rounded-lg px-2 py-1 focus:outline-none"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onBlur={handleSave}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSave();
                if (e.key === "Escape") setIsEditing(false);
              }}
              autoFocus
            />
          ) : (
            <span
              className={`text-xs font-medium truncate cursor-pointer ${
                item.completed ? "line-through text-slate-500" : "text-slate-200"
              }`}
              onDoubleClick={() => setIsEditing(true)}
            >
              {item.label}
            </span>
          )}

          {(item.quantity || item.unit) && (
            <span className="qty-badge text-[10px]">
              {item.quantity && `×${item.quantity}`}
              {item.unit && ` ${item.unit}`}
            </span>
          )}
        </div>
      </div>

      {/* Action Buttons (Edit / Delete) */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-emerald-400 hover:bg-white/5 transition-colors"
          onClick={() => setIsEditing(true)}
          title="Edit"
        >
          <Edit2 className="w-3 h-3" />
        </button>
        <button
          className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
          onClick={() => onDelete(item._id)}
          title="Delete"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};

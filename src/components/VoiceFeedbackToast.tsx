import * as React from "react";
import { CheckCircle2, Trash2, Plus, AlertCircle, Sparkles, Info } from "lucide-react";

export type ToastType = "add" | "remove" | "update" | "error" | "info";

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
}

interface VoiceFeedbackToastProps {
  toasts: Toast[];
  onDismiss: (id: string) => void;
}

const TOAST_CONFIG: Record<ToastType, { icon: React.ReactNode; color: string; bg: string }> = {
  add: {
    icon: <Plus className="w-4 h-4 text-emerald-400" />,
    color: "#00ff87",
    bg: "rgba(0, 255, 135, 0.12)",
  },
  remove: {
    icon: <Trash2 className="w-4 h-4 text-rose-400" />,
    color: "#f43f5e",
    bg: "rgba(244, 63, 94, 0.12)",
  },
  update: {
    icon: <CheckCircle2 className="w-4 h-4 text-cyan-400" />,
    color: "#06b6d4",
    bg: "rgba(6, 182, 212, 0.12)",
  },
  error: {
    icon: <AlertCircle className="w-4 h-4 text-amber-400" />,
    color: "#fbbf24",
    bg: "rgba(251, 191, 36, 0.12)",
  },
  info: {
    icon: <Sparkles className="w-4 h-4 text-emerald-400" />,
    color: "#10e57a",
    bg: "rgba(16, 229, 122, 0.12)",
  },
};

export const VoiceFeedbackToast: React.FC<VoiceFeedbackToastProps> = ({
  toasts,
  onDismiss,
}) => {
  return (
    <div className="fixed top-20 right-6 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
      {toasts.map((toast) => {
        const cfg = TOAST_CONFIG[toast.type];
        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-3 p-3 px-4 rounded-2xl bg-slate-900/90 backdrop-blur-xl border border-white/10 shadow-2xl transition-all animate-slideUp cursor-pointer hover:border-emerald-500/40"
            onClick={() => onDismiss(toast.id)}
          >
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: cfg.bg }}
            >
              {cfg.icon}
            </div>
            <span className="text-xs font-semibold text-white leading-snug">{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
};

// Hook for managing toasts
export function useToasts() {
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  const addToast = React.useCallback(
    (type: ToastType, message: string, duration = 3000) => {
      const id = Math.random().toString(36).slice(2);
      setToasts((prev) => [...prev, { id, type, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    },
    []
  );

  const dismissToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { toasts, addToast, dismissToast };
}

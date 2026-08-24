import * as React from "react";
import { VoiceState } from "../voice/useVoiceEngine";
import { SUPPORTED_LANGUAGES, Language } from "../voice/languageConfig";
import { Mic, MicOff, Loader2, Volume2, AlertCircle } from "lucide-react";

interface VoiceOrbProps {
  voiceState: VoiceState;
  language: Language;
  interimText: string;
  onToggle: () => void;
  onLanguageChange: (lang: Language) => void;
  onOpenModal?: () => void;
}

const STATE_CONFIG = {
  idle: {
    label: "Tap to Speak",
    ringColor: "rgba(0, 255, 135, 0.2)",
    coreGradient: "linear-gradient(135deg, #00ff87, #10b981)",
    pulse: false,
  },
  listening: {
    label: "Listening...",
    ringColor: "rgba(0, 255, 135, 0.6)",
    coreGradient: "linear-gradient(135deg, #00ff87, #10e57a)",
    pulse: true,
  },
  processing: {
    label: "Thinking...",
    ringColor: "rgba(6, 182, 212, 0.5)",
    coreGradient: "linear-gradient(135deg, #06b6d4, #10b981)",
    pulse: true,
  },
  speaking: {
    label: "Assistant Speaking",
    ringColor: "rgba(52, 211, 153, 0.5)",
    coreGradient: "linear-gradient(135deg, #34d399, #059669)",
    pulse: true,
  },
  error: {
    label: "Error — retry",
    ringColor: "rgba(244, 63, 94, 0.4)",
    coreGradient: "linear-gradient(135deg, #f43f5e, #e11d48)",
    pulse: false,
  },
};

export const VoiceOrb: React.FC<VoiceOrbProps> = ({
  voiceState,
  language,
  interimText,
  onToggle,
  onLanguageChange,
  onOpenModal,
}) => {
  const [showLangPicker, setShowLangPicker] = React.useState(false);
  const cfg = STATE_CONFIG[voiceState];

  const OrbIcon = () => {
    if (voiceState === "processing") return <Loader2 className="w-7 h-7 animate-spin text-slate-950" />;
    if (voiceState === "speaking") return <Volume2 className="w-7 h-7 text-slate-950" />;
    if (voiceState === "error") return <AlertCircle className="w-7 h-7 text-white" />;
    return <Mic className="w-7 h-7 text-slate-950" />;
  };

  return (
    <div className="flex flex-col items-center">
      {/* Interim transcript bubble */}
      {interimText && (
        <div
          onClick={onOpenModal}
          className="mb-3 px-4 py-2 rounded-2xl bg-slate-900/90 border border-emerald-500/30 text-emerald-300 text-xs shadow-2xl backdrop-blur-xl max-w-xs text-center cursor-pointer hover:border-emerald-400 transition-all animate-bounce"
        >
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 mr-2 animate-ping" />
          "{interimText}"
        </div>
      )}

      {/* Floating Control Pill */}
      <div className="flex items-center gap-3 p-2 px-3 rounded-full bg-slate-950/85 backdrop-blur-2xl border border-white/10 shadow-2xl">
        {/* Language selector */}
        <div className="relative">
          <button
            className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/5 flex items-center justify-center text-sm transition-all"
            onClick={() => setShowLangPicker((p) => !p)}
            title="Switch Language"
          >
            {language.flag}
          </button>
          {showLangPicker && (
            <div className="absolute bottom-14 left-0 w-44 rounded-xl bg-slate-900/95 backdrop-blur-xl border border-emerald-500/20 p-1.5 shadow-2xl z-50">
              {SUPPORTED_LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-2 transition-colors ${
                    lang.code === language.code
                      ? "bg-emerald-500/20 text-emerald-300 font-semibold"
                      : "text-slate-300 hover:bg-white/5"
                  }`}
                  onClick={() => {
                    onLanguageChange(lang);
                    setShowLangPicker(false);
                  }}
                >
                  <span>{lang.flag}</span>
                  <span>{lang.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Center Glowing Mic */}
        <button
          onClick={onToggle}
          className={`voice-dock-mic ${voiceState === "listening" ? "active" : ""}`}
          style={{ background: cfg.coreGradient }}
          disabled={voiceState === "processing"}
          title={cfg.label}
        >
          <OrbIcon />
        </button>

        {/* Expand to Full Immersive Screen */}
        <button
          onClick={onOpenModal}
          className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/5 flex items-center justify-center text-slate-300 hover:text-emerald-400 transition-all text-xs font-semibold"
          title="Open Voice Studio"
        >
          Studio
        </button>
      </div>
    </div>
  );
};

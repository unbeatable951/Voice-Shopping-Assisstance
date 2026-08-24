import React, { useState, useEffect } from "react";
import { RibbonWaveCanvas } from "./RibbonWaveCanvas";
import { Language, SUPPORTED_LANGUAGES } from "../voice/languageConfig";
import { Mic, MicOff, ChevronLeft, Trash2, Edit3, Check, Globe, Sparkles, X } from "lucide-react";

interface VoiceRecordingModalProps {
  isOpen: boolean;
  onClose: () => void;
  isListening: boolean;
  onToggleListening: () => void;
  interimText: string;
  transcripts: Array<{ id: string; text: string; isUser: boolean }>;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onQuickCommand?: (text: string) => void;
}

export const VoiceRecordingModal: React.FC<VoiceRecordingModalProps> = ({
  isOpen,
  onClose,
  isListening,
  onToggleListening,
  interimText,
  transcripts,
  language,
  onLanguageChange,
  onQuickCommand,
}) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [waveMode, setWaveMode] = useState<"circular" | "horizontal">("circular");

  // Timer counter when listening
  useEffect(() => {
    let interval: any;
    if (isListening) {
      interval = setInterval(() => {
        setElapsedSeconds((s) => s + 1);
      }, 1000);
    } else {
      setElapsedSeconds(0);
    }
    return () => clearInterval(interval);
  }, [isListening]);

  if (!isOpen) return null;

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `00:${mins.toString().padStart(2, "0")}:${remainingSecs.toString().padStart(2, "0")}`;
  };

  const latestUserTranscript = transcripts.filter((t) => t.isUser).slice(-1)[0]?.text || "";
  const displayText = interimText || latestUserTranscript || "Tap the microphone and say something like \"Add 2 bottles of milk\"";

  return (
    <div className="voice-modal-backdrop">
      <div className="voice-modal-content">
        {/* Top Navigation Bar */}
        <div className="flex items-center justify-between py-2 border-b border-white/5">
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex flex-col items-center">
            <span className="text-xs font-semibold tracking-wider uppercase text-slate-400">
              {isListening ? "Listening Active" : "Voice Assistant"}
            </span>
            <div className="flex items-center gap-1 mt-0.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  isListening ? "bg-emerald-400 animate-ping" : "bg-slate-500"
                }`}
              />
              <span className="text-[11px] text-emerald-400 font-mono">
                {isListening ? "RECORDING" : "STANDBY"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setWaveMode((m) => (m === "circular" ? "horizontal" : "circular"))}
              className="w-10 h-10 rounded-full flex items-center justify-center text-slate-400 hover:text-emerald-400 bg-white/5 hover:bg-white/10 transition-colors text-xs font-semibold"
              title="Toggle Wave Style"
            >
              {waveMode === "circular" ? "⭕" : "〰️"}
            </button>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full flex items-center justify-center text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Center Waveform & Transcription Hero */}
        <div className="flex-1 flex flex-col items-center justify-center py-4 relative">
          {/* Animated Ribbon Canvas */}
          <div className="relative flex items-center justify-center">
            <RibbonWaveCanvas
              mode={waveMode}
              isListening={isListening}
              width={340}
              height={waveMode === "circular" ? 340 : 180}
              className="my-auto"
            />
          </div>

          {/* Timecode Badge */}
          <div className="mt-2">
            <div className="timer-pill">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>{formatTimer(elapsedSeconds)}</span>
            </div>
          </div>

          {/* Live Transcript Display */}
          <div className="live-speech-box px-4">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              {interimText ? (
                <span>
                  <span className="live-speech-highlight">{interimText}</span>
                  <span className="inline-block w-2 h-5 ml-1 bg-emerald-400 animate-pulse" />
                </span>
              ) : latestUserTranscript ? (
                <span>"{latestUserTranscript}"</span>
              ) : (
                <span className="text-slate-400 font-normal text-base sm:text-lg">
                  Speak naturally to add, check, or search items...
                </span>
              )}
            </h2>
          </div>

          {/* Quick Voice Suggestion Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-3 max-w-md">
            {[
              "Add 3 apples",
              "Buy organic milk",
              "Search coffee under $5",
              "Check off eggs",
            ].map((hint, idx) => (
              <button
                key={idx}
                onClick={() => onQuickCommand && onQuickCommand(hint)}
                className="text-xs px-3 py-1.5 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/20 transition-colors flex items-center gap-1.5"
              >
                <Sparkles className="w-3 h-3" />
                {hint}
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Dock Controls */}
        <div className="pt-4 border-t border-white/5">
          <div className="flex items-center justify-center gap-6">
            {/* Language Selector */}
            <div className="relative">
              <button
                onClick={() => setShowLangPicker((p) => !p)}
                className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                title="Change Language"
              >
                <span className="text-lg">{language.flag}</span>
              </button>

              {showLangPicker && (
                <div className="absolute bottom-16 left-0 w-48 rounded-xl bg-slate-900/95 backdrop-blur-xl border border-emerald-500/20 p-2 shadow-2xl z-50 space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1">
                    Select Language
                  </div>
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        onLanguageChange(lang);
                        setShowLangPicker(false);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-2 transition-colors ${
                        lang.code === language.code
                          ? "bg-emerald-500/20 text-emerald-300 font-semibold"
                          : "text-slate-300 hover:bg-white/5"
                      }`}
                    >
                      <span>{lang.flag}</span>
                      <span>{lang.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Glowing Center Mic Button */}
            <button
              onClick={onToggleListening}
              className={`voice-dock-mic ${isListening ? "active" : ""}`}
              title={isListening ? "Stop listening" : "Start listening"}
            >
              {isListening ? (
                <Mic className="w-7 h-7 text-slate-950 animate-pulse" />
              ) : (
                <MicOff className="w-7 h-7 text-slate-950" />
              )}
            </button>

            {/* Close / Done Button */}
            <button
              onClick={onClose}
              className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:text-emerald-400 hover:bg-white/10 transition-colors"
              title="Close Voice Assistant"
            >
              <Check className="w-5 h-5" />
            </button>
          </div>

          <div className="text-center mt-3">
            <span className="text-xs text-slate-400 font-medium">
              {isListening ? "Listening... Speak now" : "Tap green microphone to speak"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

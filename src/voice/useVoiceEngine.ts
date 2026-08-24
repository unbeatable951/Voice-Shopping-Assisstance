import { useState, useCallback, useRef } from "react";
import { Language, DEFAULT_LANGUAGE } from "./languageConfig";
import { parseVoiceCommand, ParsedCommand } from "./useGeminiNLP";

export type VoiceState = "idle" | "listening" | "processing" | "speaking" | "error";

export interface TranscriptEntry {
  id: string;
  text: string;
  isUser: boolean;
  isFinal?: boolean;
  fadeOut?: boolean;
}

interface UseVoiceEngineOptions {
  onCommand: (cmd: ParsedCommand, transcript: string) => void;
  currentListItems?: string[];
}

export function useVoiceEngine({ onCommand, currentListItems = [] }: UseVoiceEngineOptions) {
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [language, setLanguage] = useState<Language>(DEFAULT_LANGUAGE);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);
  const [interimText, setInterimText] = useState("");

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const isListeningRef = useRef(false);

  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string;

  const speak = useCallback(
    (text: string, lang: Language) => {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang.code;
      utter.rate = 1.05;
      utter.pitch = 1;

      setVoiceState("speaking");
      utter.onend = () => setVoiceState("idle");
      utter.onerror = () => setVoiceState("idle");
      window.speechSynthesis.speak(utter);
    },
    []
  );

  const addTranscript = useCallback((text: string, isUser: boolean) => {
    const id = Math.random().toString(36).slice(2);
    setTranscripts((prev) => [...prev.slice(-19), { id, text, isUser, isFinal: true }]);
    // Fade out after 30 seconds
    setTimeout(() => {
      setTranscripts((prev) =>
        prev.map((t) => (t.id === id ? { ...t, fadeOut: true } : t))
      );
      setTimeout(() => {
        setTranscripts((prev) => prev.filter((t) => t.id !== id));
      }, 2000);
    }, 30000);
  }, []);

  const startListening = useCallback(() => {
    const SpeechRecognition =
      window.SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceState("error");
      addTranscript("Voice recognition is not supported in this browser. Please use Chrome or Edge.", false);
      return;
    }

    if (isListeningRef.current) {
      recognitionRef.current?.stop();
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language.code;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognitionRef.current = recognition;
    isListeningRef.current = true;
    setVoiceState("listening");
    setInterimText("");

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = "";
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += t;
        } else {
          interim += t;
        }
      }

      setInterimText(interim);

      if (finalTranscript.trim()) {
        setInterimText("");
        setVoiceState("processing");
        addTranscript(finalTranscript.trim(), true);

        parseVoiceCommand(finalTranscript.trim(), currentListItems, apiKey)
          .then((cmd) => {
            onCommand(cmd, finalTranscript.trim());
            addTranscript(cmd.spokenResponse, false);
            speak(cmd.spokenResponse, language);
          })
          .catch(() => {
            const errMsg = "Sorry, I ran into an error. Please try again.";
            addTranscript(errMsg, false);
            speak(errMsg, language);
            setVoiceState("idle");
          });
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error("Speech recognition error:", event.error);
      isListeningRef.current = false;
      setInterimText("");
      if (event.error === "no-speech") {
        setVoiceState("idle");
      } else {
        setVoiceState("error");
        setTimeout(() => setVoiceState("idle"), 2000);
      }
    };

    recognition.onend = () => {
      isListeningRef.current = false;
      setInterimText("");
      if (voiceState === "listening") setVoiceState("idle");
    };

    recognition.start();
  }, [language, currentListItems, apiKey, onCommand, speak, addTranscript, voiceState]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    isListeningRef.current = false;
    setVoiceState("idle");
    setInterimText("");
  }, []);

  const changeLanguage = useCallback(
    (lang: Language) => {
      setLanguage(lang);
      if (isListeningRef.current) stopListening();
    },
    [stopListening]
  );

  return {
    voiceState,
    language,
    transcripts,
    interimText,
    startListening,
    stopListening,
    changeLanguage,
    speak,
    isListening: voiceState === "listening",
  };
}

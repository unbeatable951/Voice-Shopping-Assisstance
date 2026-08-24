export interface Language {
  code: string;
  label: string;
  flag: string;
  voiceName?: string;
}

export const SUPPORTED_LANGUAGES: Language[] = [
  { code: "en-US", label: "English", flag: "🇺🇸", voiceName: "en-US" },
  { code: "es-ES", label: "Español", flag: "🇪🇸", voiceName: "es-ES" },
  { code: "fr-FR", label: "Français", flag: "🇫🇷", voiceName: "fr-FR" },
  { code: "hi-IN", label: "हिन्दी", flag: "🇮🇳", voiceName: "hi-IN" },
  { code: "de-DE", label: "Deutsch", flag: "🇩🇪", voiceName: "de-DE" },
  { code: "zh-CN", label: "中文", flag: "🇨🇳", voiceName: "zh-CN" },
];

export const DEFAULT_LANGUAGE = SUPPORTED_LANGUAGES[0];

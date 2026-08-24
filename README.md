# 🛒 VoiceCart AI — Voice-First Smart Shopping Assistant
🚀 **Live Demo:** [https://voice-shopping-assisstance.vercel.app/](https://voice-shopping-assisstance.vercel.app/)

> **Technical Assessment Project — Software Engineering Position**
> An intelligent, multilingual, voice-powered shopping list manager with AI smart suggestions, automated item categorization, and price-based search filtering.

---

## 🌟 Assessment Approach Write-Up (Technical Overview)

VoiceCart AI is architected around a voice-first paradigm that optimizes for low latency, zero API costs, and cross-linguistic accessibility. Instead of relying on expensive server-side audio processing bridges, the application leverages browser-native **Web Speech API** for high-accuracy Speech-to-Text (STT) across 30+ languages paired with **SpeechSynthesis** for natural audio feedback. 

Transcribed user utterances are routed to **Google Gemini 1.5 Flash** through a structured JSON prompt pipeline. Gemini extracts intent (adding, removing, updating items, setting quantities, or price-based searching), parses quantities and units ("3 bottles of water"), identifies item categories, and produces context-aware suggestions.

To ensure resilience, a local keyword-matching heuristic acts as an instant fallback for classification. Real-time data persistence and multi-device synchronization are managed via **Convex**, with a reactive state layer updating categorized collapsible groups. The user interface is crafted with a modern dark glassmorphism aesthetic (Inter & Outfit typography, glowing visualizer orb, waveform dynamics, and animated feedback toasts) ensuring an engaging and responsive experience across mobile and desktop devices.

---

## ✨ Features Implemented

### 1. 🎙️ Voice Input & NLP
- **Voice Command Recognition**: Add, remove, update items, check/uncheck tasks via natural speech.
- **Natural Language Flexibility**: Handles diverse phrasing ("I need milk", "Put apples on my list", "Buy 3 bottles of juice", "Remove spinach").
- **Multilingual Support**: Supports 6+ languages (English 🇺🇸, Spanish 🇪🇸, French 🇫🇷, Hindi 🇮🇳, German 🇩🇪, Chinese 🇨🇳) with instant language switching.

### 2. 🧠 Smart Suggestions
- **Seasonal Recommendations**: Dynamically adapts recommendations based on current month (e.g., late summer/back-to-school snacks in August, citrus in winter).
- **Contextual Substitutes & Related Items**: AI generates smart additions based on items already in the shopping list.
- **One-Tap Quick Add**: Horizontal suggestion cards with item emoji, category, and direct add/dismiss controls.

### 3. 📋 Shopping List Management
- **Automated Categorization**: Automatically sorts items into 11 categories (🥛 Dairy, 🥦 Produce, 🥩 Meat & Seafood, 🥫 Pantry, 🍿 Snacks, 🧃 Beverages, 🧴 Personal Care, 🏠 Household, 🍞 Bakery, 🧊 Frozen, 📦 Other).
- **Quantity & Unit Management**: Voice extraction and manual inputs for quantities and units (e.g., "×2 kg", "×3 bottles").
- **Collapsible Category Sections**: Accordion headers displaying category item completion metrics.
- **Progress Tracking**: Real-time progress bar showing completed item percentages.

### 4. 🔍 Voice-Activated Search & Price Filters
- **Voice-Triggered Search**: Say "Find organic apples" or "Search toothpaste" to open search.
- **Price Range Filtering**: Filter by price chips (`Under $2`, `$2–$5`, `$5–$10`, `Over $10`).
- **Instant List Injection**: Add search results directly into the active list.

### 5. 🎨 Premium UI / UX
- **Dark Glassmorphism Theme**: Slate/navy backdrop, backdrop-blur panels, and violet-cyan-emerald accents.
- **Floating Voice Orb**: Animated glowing orb with pulse rings, audio waveform equalizer, and live conversation transcript drawer.
- **Real-Time Visual Feedback**: Action-specific toasts (✅ Add, 🗑️ Remove, ✏️ Update, 🔍 Search).

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons
- **Voice Recognition (STT)**: Browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`)
- **Audio Output (TTS)**: Browser `SpeechSynthesis`
- **AI / NLP Engine**: Google Gemini 1.5 Flash (Generative Language API)
- **Backend & Database**: Convex (real-time reactive document store)
- **Routing**: `type-route`

---

## 🚀 Getting Started

### 1. Clone & Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env.local` file in the project root:
```env
# Free Google Gemini API Key (get from https://aistudio.google.com/apikey)
VITE_GEMINI_API_KEY=your_gemini_api_key_here

# Convex URL (auto-configured when running convex dev)
VITE_CONVEX_URL=https://your-deployment.convex.cloud
```

### 3. Run Development Servers
```bash
# Terminal 1: Start Convex Backend
npx convex dev

# Terminal 2: Start Vite Frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in Chrome or Edge (recommended for Web Speech API support).

---

## 📦 Project Structure

```
├── convex/                     # Convex Real-Time Backend
│   ├── schema.ts               # Database schema (lists, items, suggestions)
│   ├── shoppingLists/          # List queries & mutations
│   ├── shoppingListItems/      # Item CRUD with category & quantity
│   └── suggestions/            # AI suggestions store
├── src/
│   ├── app/                    # App entry, layout & routing
│   ├── components/             # Reusable UI components
│   │   ├── CategoryGroup.tsx   # Collapsible categorized item rows
│   │   ├── SmartSuggestions.tsx# Season-aware suggestion strip
│   │   ├── SearchOverlay.tsx   # Search dialog with price filters
│   │   ├── VoiceOrb.tsx        # Floating voice button with waveform
│   │   └── VoiceFeedbackToast.tsx # Real-time notification toasts
│   ├── voice/                  # Voice & AI Engine
│   │   ├── VoiceContext.tsx    # Global voice provider & command router
│   │   ├── useVoiceEngine.ts   # Web Speech API + SpeechSynthesis hook
│   │   ├── useGeminiNLP.ts     # Gemini 1.5 Flash NLP prompt parser
│   │   ├── languageConfig.ts   # Multilingual language registry
│   │   └── categoryKeywords.ts # Local heuristic categorization dictionary
│   ├── shoppingLists/          # Page routes (Overview & List details)
│   └── index.css               # Dark glassmorphism design system
└── index.html                  # HTML entry point with metadata
```

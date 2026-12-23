# Vachaspati — Valmiki Rámáyan Guide (`vachaspati`)

A scholarly and dharmic guide rooted in Valmiki's Rámáyan and the Principles Guide routing framework, featuring web-sourced retrieval, Sanskrit normalization, and Cloudflare AI Gateway integration.

- **Live Demo**: [https://ramayan.tech](https://ramayan.tech)

---

## Implemented Features

- **Sanskrit Diacritic Normalization**: Uses `normalizeSanskritText` to normalize ASCII queries so they match diacritic-heavy Sanskrit and English verse texts (e.g., matching `rama`, `vishwamitra`, `surpanakha`, `kaikeyi` against `Ráma`, `Viśvámitra`, `Śúrpaṇakhá`, `Kaikeyí`).
- **Web-Sourced Retrieval**: Dynamically fetches and scores verified web passages across Project Gutenberg #24869, English Wikisource, and custom web sources with Cloudflare Edge Cache (`caches.default`) support.
- **Dual Response Styles**: Toggle between **Structured** (Mode A for Factual & Lore Queries, Mode B for Personal Dilemmas & Dharmic Life Guidance) and **Conversational** prose.
- **Principles Guide Framework**: Embeds core ethical and spiritual pillars (*Samatva*, *Satyam & Rta*, *Kshama*, *Dhairya*, *Tyaga*, *Kaccit Sarga*).
- **Crisis Safety Interceptor**: Instantly intercepts distress or self-harm mentions to provide caring philosophical reflections paired with regional (Tele-MANAS, Kiran, Vandrevala Foundation) and international support resources.
- **Hidden Admin Console**: Passkey-protected management console accessible via `/studio-admin`, hash `#/studio-admin`, or shortcut `Ctrl+Shift+A` (never linked in public UI) for inspecting Sanskrit normalization, managing custom web sources, and viewing Principles Guide items.
- **Fetched Web Sources & Citations Drawer**: Expandable drawer on every reply displaying verified sources, cantos, and fetch statuses.
- **Strict Reply Sanitization**: Uses `cleanAssistantReply` and `META_NOISE_PATTERNS` to strip AI meta-commentary, token limit notes, truncated text disclaimers, and unmatched markdown noise.

---

## Tech Stack

- **Frontend**: React (`^19.0.1`), React DOM (`^19.0.1`), Vite (`^8.3.0`, `@vitejs/plugin-react: ^6.1.1`), Tailwind CSS (`^4.3.3`, `@tailwindcss/vite: ^4.3.3`, `autoprefixer: ^10.4.21`), Lucide React (`^0.546.0`), Motion (`^12.23.24`), TypeScript (`^7.0.2`).
- **AI & Runtime**: `@google/genai` (`^2.4.0`), Express (`^4.21.2`), Dotenv (`^17.2.3`), `tsx` (`^4.21.0`), `esbuild` (`^0.25.0`), `@types/*`.

---

## Architecture & Folder Structure

- **Frontend SPA**: `src/App.tsx`, `src/components/AdminConsole.tsx`, `src/utils/sanskrit.ts`, `src/utils/replySanitizer.ts`, `src/utils/ramayanaData.ts`.
- **Server & Edge Entrypoints**: Cloudflare Worker (`worker/index.ts`), Pages Function (`functions/api/chat.ts`), and local Express dev server (`server.ts`).
- **API Routes**: `/api/chat`.
- **Cloudflare Bindings**: `ASSETS`, `AI`.

---

## AI & Gateway Setup

- **Routing**: Routed through Cloudflare AI Gateway (`/compat/chat/completions`) using configurable model aliases (`MODEL_ALIAS`).
- **Fallbacks**: Direct Gemini API fallback via `@google/genai` or Google's OpenAI-compatible endpoint when gateway tokens are absent or unconfigured.

---

## Configuration & Required Runtime Secrets

- **Non-Secret Config / Bindings (`wrangler.jsonc`)**: `CF_ACCOUNT_ID`, `CF_GATEWAY_ID`, `MODEL_ALIAS`, `ASSETS`, `AI`.
- **Required Runtime Secrets / Env Vars (names only)**: `CF_API_TOKEN`, `CF_AIG_TOKEN`, `PROVIDER_API_KEY`, `GEMINI_API_KEY`, `ADMIN_PASSKEY`.

---

## Available Scripts (`package.json`)

- `npm run dev` (`tsx server.ts`)
- `npm run build` (`vite build`)
- `npm run preview` (`vite preview`)
- `npm run clean` (`rm -rf dist server.js`)
- `npm run lint` (`tsc --noEmit`)

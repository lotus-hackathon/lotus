# Echoes

**Tagline:** Preserve your stories. Hear them again. Talk across time.

Echoes is a hackathon web app where users journal memories (text and optional video diary), AI reconstructs **time-aware personas** at chosen life stages, and users **chat** with a simulated “past self” grounded in those memories—with optional **ElevenLabs** voice playback. Data stays **local** (JSON file store); no hosted database or auth in the MVP.

---

## Web app

| | |
|---|---|
| **Name** | **Echoes** |
| **Stack** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion |
| **AI** | OpenAI GPT-4o (persona generation + chat) |
| **Voice** | ElevenLabs TTS (+ optional voice clone flow) |
| **Data** | Local `data/db.json` (gitignored after first run; seeded from `data/seed-memories.ts`) |

---

## Repository layout

The Next.js application lives under **`fe/`**:

```
lotus/
├── README.md                 ← this file
└── fe/
    ├── app/                  # App Router: pages + API routes
    │   ├── api/              # /api/chat, /api/persona, /api/memories, /api/tts, …
    │   ├── chat/
    │   ├── memories/
    │   ├── persona/
    │   ├── layout.tsx
    │   ├── page.tsx          # Landing (home)
    │   └── globals.css
    ├── components/           # UI (nav, chat, memory, persona, home sections, …)
    ├── lib/                  # openai, store, elevenlabs, persona-engine, inference, safety, …
    ├── types/                # Shared TypeScript types
    ├── data/                 # seed data, demo questions, db.json (runtime)
    ├── public/
    ├── package.json
    ├── .env.example
    ├── PRD.md                # Product requirements
    ├── CLAUDE.md             # Project / agent notes
    └── AGENTS.md             # Multi-agent file-scope rules
```

---

## Prerequisites

- **Node.js** 20+ (see `fe/package.json` / Next.js 16 expectations)
- **npm** (project uses `package-lock.json`)

---

## Environment variables

Copy `fe/.env.example` to **`fe/.env.local`** (or `.env`) and set:

| Variable | Required | Purpose |
|----------|----------|---------|
| `OPENAI_API_KEY` | **Yes** (for persona + chat) | GPT-4o persona generation and chat |
| `ELEVENLABS_API_KEY` | No | Natural “Listen” TTS on assistant messages |
| `ELEVENLABS_VOICE_ID` | No | Default voice when none selected in UI |
| `ELEVENLABS_MODEL_ID` | No | Optional TTS model override |

Without ElevenLabs, chat still works; **Listen** falls back to the browser’s speech synthesis.

---

## Build & run

From the **`fe/`** directory:

```bash
cd fe
npm install
```

**Development**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

**Production build**

```bash
npm run build
npm start
```

**Lint**

```bash
npm run lint
```

---

## Current progress (MVP)

| Area | Status |
|------|--------|
| Landing / marketing UI | Done (glass aesthetic, motion) |
| Memories journal + timeline | Done (text, age/year, optional video diary) |
| Persona generation (OpenAI) + age slider | Done |
| Chat with persona (GPT-4o) | Done |
| Grounding / inference / safety / response metadata | Done (see `lib/`) |
| Voice playback (ElevenLabs + browser fallback) | Done |
| Local JSON persistence (`data/db.json`) | Done |
| Chat UI session (sessionStorage per age) | Done |
| Auth / multi-user / hosted DB | Out of scope (demo) |

See **`fe/PRD.md`** for full product scope and demo script ideas.

---

## Future features (roadmap)

Ideas for beyond the hackathon MVP—not implemented yet. Each depends on product, privacy, and platform policy choices.

| Idea | Notes |
|------|--------|
| **Social → diary** | Optional import or summarization of your **Facebook / Instagram** (or similar) activity into dated diary entries—requires OAuth, explicit consent, and compliance with each platform’s terms. |
| **Voice + visual at that age** | Deeper **voice cloning** (beyond preset TTS) and a **visual presence** (e.g. stylized portrait or age-conditioned imagery) tied to a life stage—not identity replication; clearly labeled as AI-assisted. |
| **Realtime conversation** | **Low-latency voice chat** (streamed speech in/out) with the persona instead of text + “Listen”—needs streaming STT/TTS and session design. |
| **Auto diary from chat** | After a session, **draft a new diary entry** from what “present you” told “past you” (e.g. how you’re doing now)—user reviews and saves; optional summarization of the thread. |
| **Share diary** | **Export or share** memories / timeline (read-only link, PDF, or private family share)—with granular privacy controls. |

These are directional; prioritize based on trust, safety, and sponsor APIs (OpenAI, ElevenLabs, social platforms).

---

## Team

| Name | Role / notes |
|------|----------------|
| _Dinh Xuan Minh_ | _Frontend, Backend, AI_ |
| _Vo Hoang Khanh_ |_Frontend, _Design_, _presenter_ |
| _Huynh Ngoc Duy_ | _Frontend_, _Design_ |
| _Nguyen Viet Quan_ | _Presenter_ |


---

## License & disclaimer

Hackathon / demo project. Echoes simulates **memory-based personas**—it does not “resurrect” anyone. Prefer language like “AI reflection companion” and “memory-based reconstruction.” See `fe/PRD.md` for safety and trust language.

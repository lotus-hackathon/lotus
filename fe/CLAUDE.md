# Claude Project Rules

## Product
Echoes — AI-powered digital legacy platform. Users journal memories, AI reconstructs interactive personas at specific life stages, users chat with their past selves.
See `PRD.md` for full spec.

## Goal
Demoable end-to-end MVP. Speed over perfection. Every change must keep `npm run dev` working.

## Tech Stack
- **Framework:** Next.js 15 (App Router), TypeScript, Tailwind CSS
- **AI:** OpenAI GPT-4o (chat + persona generation)
- **Voice:** ElevenLabs (TTS for persona responses)
- **Data:** Local JSON file (`data/db.json`, gitignored; seeded from `data/seed-memories.ts` on first run)
- **Package manager:** npm

## Project Structure
```
fe/
├── app/              # Next.js App Router pages + API routes
│   ├── (routes)/     # Page groups
│   ├── api/          # Route handlers
│   └── layout.tsx
├── components/       # Shared UI components
├── lib/              # Utilities, API clients, constants
│   ├── openai.ts
│   ├── store.ts
│   └── elevenlabs.ts
├── types/            # Shared TypeScript types
└── data/             # Local mock data (for demo fallback)
```

## Feature Status
| Feature | Status |
|---|---|
| Project scaffold | Done |
| Memory input (text) | Planned |
| Memory timeline UI | Planned |
| Persona generation (OpenAI) | Planned |
| Chat with persona | Planned |
| Time slider (age picker) | Planned |
| Voice playback (ElevenLabs) | Done (TTS + voice picker / clone ID) |
| JSON file store | Done |
| OpenAI (persona + chat) | Done |

## Multi-agent Workflow
This repo uses parallel Claude Code agents on feature branches. See `AGENTS.md` for branch ownership and file scoping rules.

**Build order:**
1. **Foundation (main):** shared types, lib stubs, mock data, layout — built first, before branching.
2. **Feature branches (parallel):** each agent works on its own branch with no file overlap.
3. **Integration (main):** branches merge one at a time, wiring features together.

**Golden rule:** if your change would affect another agent's files, STOP and ask the user.

## Git Workflow
- **Every new feature gets its own branch.** Create it before writing any code.
- **Commit frequently.** Commit after every small, working increment — don't batch large changes.
- Branch naming: `feat/<feature-name>`, e.g. `feat/foundation`, `feat/memory-input`, `feat/chat`.
- Commit messages: short, imperative, describe what was added (e.g. "add shared types and lib stubs").
- **NEVER commit without verifying first.** Follow the pre-commit checklist below.

## Pre-commit Checklist (MANDATORY)
Before every commit, run these steps in order. Do NOT skip any.

1. **Build check** — `npx next build` must pass with no errors.
2. **Dev server test** — `npm run dev`, open the affected page in browser, verify it renders correctly.
3. **No regressions** — check that existing pages still work (nav, home, other features).
4. Only after all 3 pass → stage and commit.

## Engineering Rules
1. Mock first if an integration isn't ready. Label: `// MOCK: replace with real [service] call`.
2. Never block progress on one missing API key.
3. Read files before editing. List target files before changing them.
4. Keep changes scoped — no unrelated refactors.
5. When uncertain, ask the user. Never guess at data shapes, API contracts, or integration behavior.

## AI Persona Rules
- Time-bound: persona at age X must not reference events after age X.
- Graceful uncertainty over hallucination when context is thin.
- Sensitive topics get gentle in-character redirection.

## Safety Language
Use: "simulated persona", "memory-based reconstruction", "AI reflection companion"
Avoid: "bring back", "digital twin", "resurrect"

## After Each Task
Report: (1) what changed, (2) files modified, (3) what's missing, (4) risks, (5) next step.

@AGENTS.md

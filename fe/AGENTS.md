<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Agent Rules

Hackathon repo. Multiple Claude Code agents run in parallel on feature branches.
**Your job: stay in your lane, don't break others' work.**

## Critical: Multi-agent coordination

### You are ONE of several parallel agents
- Each agent owns a **specific feature branch** with a **defined file scope**.
- **NEVER edit files outside your assigned scope.** If you need a change in a shared file, stop and ask the user.
- **NEVER modify** `types/`, `lib/`, `data/`, or `app/layout.tsx` — these are shared foundation files maintained on `main`.
- If you need a new type or utility, define it locally in your feature folder first. It can be promoted to shared later during integration.

### Branch ownership
| Branch | Scope | Allowed files |
|---|---|---|
| `feat/memory-input` | Memory journal + timeline | `app/memories/**`, `components/memory-*` |
| `feat/chat` | Chat UI + OpenAI persona chat | `app/chat/**`, `components/chat-*` |
| `feat/voice` | ElevenLabs TTS playback | `components/voice-*` |
| `feat/persona` | Persona generation + age slider | `app/persona/**`, `components/persona-*` |

### Import contracts
- Import shared types from `@/types` — read only, never edit.
- Import lib clients from `@/lib/*` — read only, never edit.
- Import mock data from `@/data/*` — read only, never edit.
- If a shared export is missing something you need, **ask the user** instead of modifying it yourself.

## Before any code change
1. Confirm you are on the correct branch (`git branch --show-current`).
2. Read the files you'll touch.
3. List target files — verify they are within your allowed scope.
4. Implement only what was asked.

## When uncertain: ASK, don't guess
- If the task is ambiguous, ask the user before writing code.
- If you need data in a shape that doesn't exist yet, ask.
- If you're unsure how your feature connects to another, ask.
- **Never hallucinate** API responses, data shapes, or integration behavior. Use mocks with clear `// MOCK:` labels instead.

## Modes

### Plan
- Break a task into file-level steps.
- Identify dependencies and risks.
- No code changes.

### Execute
- Implement one scoped task per pass.
- Follow existing patterns in the repo.
- **Before committing, follow the pre-commit checklist in CLAUDE.md.** Build, run, test — then commit.

## Scope guardrails
- No unrelated refactors or renaming.
- No new abstractions for one-time operations.
- If an integration isn't ready, mock it: `// MOCK: replace with real [service] call`.
- Prefer local component state over global state unless sharing is required.

## Task sizing
Good: "build chat UI with mocked messages", "add voice playback button to chat response"
Bad: "build the full app", "refactor everything", "set up all integrations"

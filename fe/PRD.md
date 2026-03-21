# Echoes — AI-Powered Digital Legacy

> Preserve your stories. Hear them again. Talk across time.

## One-liner
A platform where users journal their life through text and voice, and AI reconstructs interactive personas of themselves (or loved ones) at any life stage — so you can literally have a conversation with your past self.

## Problem
- Memories fade. Journals sit unread. Voice recordings collect dust.
- Future generations lose the emotional perspective of their family's younger selves.
- Static archives (photos, text) cannot answer questions or express the *why* behind decisions.

## Solution
Echoes turns passive memories into interactive, time-aware AI personas.

1. **Capture** — Users record diary entries (text or voice) tagged by age/year.
2. **Synthesize** — AI analyzes accumulated memories to build a persona profile for a specific life stage: personality traits, speaking style, values, worries, emotional tone.
3. **Converse** — Users chat with the persona. It responds in-character, grounded in real memories.
4. **Hear** — Responses play back in a cloned or synthesized voice.

## Sponsor Tech Mapping
| Capability | Provider | Role |
|---|---|---|
| Conversational brain | **OpenAI** (GPT-4o) | Persona chat, memory summarization, persona generation |
| Voice synthesis | **ElevenLabs** | TTS for persona responses, voice cloning from recordings |
| Data layer | **Local JSON** (`data/db.json`) | Demo memories, personas, conversations (no hosted DB) |
| Frontend | **Next.js + Tailwind** | App shell, UI |

## MVP Scope (Hackathon)
**One persona. One demo flow. End to end.**

### What's in
- Memory journal: text entry UI with age/year tagging
- Persona generation: AI creates a persona summary from stored memories
- Chat: talk to the persona, grounded in its memories
- Voice playback: persona responses read aloud via ElevenLabs
- Time slider: pick a life stage, persona shifts accordingly

### What's out
- Multi-user accounts / auth (use a single demo account)
- Photo/video uploads
- Real voice cloning (use preset ElevenLabs voice)
- Face/avatar generation
- Mobile optimization

## User Flows

### Flow 1: Memory Input
```
Landing → "Add Memory" → Enter text (or record voice) → Tag age/year → Save → Memory appears in journal timeline
```

### Flow 2: Persona Chat
```
Journal timeline → Select life stage (slider or pick age) → View persona summary → Open chat → Converse with persona → Hear voice response
```

### Flow 3: Demo Script (for judges)
1. Show journal with 5–8 pre-loaded memories across ages 18–40
2. Select age 22 → show generated persona summary (anxious, post-grad, career uncertain)
3. Ask: "What are you most worried about right now?"
4. Persona responds in character with voice playback
5. Slide to age 35 → persona shifts (grounded, family-focused)
6. Ask the same question — different answer, different tone
7. Ask something sensitive → gentle redirection stays in character

## Data Model (Conceptual)

### Memory
| Field | Type | Notes |
|---|---|---|
| id | uuid | |
| user_id | uuid | FK to user |
| content | text | Raw diary entry |
| age | int | Age when memory occurred |
| year | int | Calendar year |
| emotion | text | AI-detected or user-tagged |
| created_at | timestamp | |

### Persona
| Field | Type | Notes |
|---|---|---|
| id | uuid | |
| user_id | uuid | FK to user |
| target_age | int | Life stage this persona represents |
| traits | jsonb | Personality markers |
| speaking_style | text | Vocabulary, tone, patterns |
| values | text[] | Priorities at this life stage |
| worries | text[] | Concerns at this life stage |
| summary | text | Full persona prompt/description |
| source_memory_ids | uuid[] | Memories used to generate this |

### Conversation
| Field | Type | Notes |
|---|---|---|
| id | uuid | |
| persona_id | uuid | FK to persona |
| messages | jsonb[] | {role, content, timestamp} |

## Persona Rules
- A persona at age X must **not** reference events after age X.
- When memories are insufficient, the persona leans into emotional truths and life-stage context rather than inventing specific facts.
- Sensitive topics (death, wills, secrets) trigger a **gentle redirection** that stays in character: *"I don't think that's something I'd focus on right now."*
- The persona speaks in **first person** ("I feel", "I remember").
- Tone varies by life stage but defaults to warm and reflective.

## Success Criteria
A judge can:
1. See a timeline of memories and understand the persona's history
2. Read a generated persona summary that feels cohesive and age-appropriate
3. Have a 3+ turn conversation that feels emotionally authentic
4. Slide between life stages and notice a real shift in personality
5. Trigger a safety redirect that stays in character
6. Hear the persona's response spoken aloud

## Post-Hackathon Vision
- Real voice cloning from user recordings
- Photo/video memory support
- Family tree with multiple personas
- Emotional heatmap timeline visualization
- Mobile app with daily journaling prompts
- Sharing: let family members talk to each other's past selves

## Safety & Trust
This app simulates memory-based personas. It does **not** resurrect anyone.

Preferred language:
- "simulated persona" / "memory-based reconstruction"
- "AI-generated reflection companion"
- "a conversation inspired by real memories"

Avoid:
- "bring back" / "talk to the dead" / "digital twin"
- Any implication of perfect identity replication

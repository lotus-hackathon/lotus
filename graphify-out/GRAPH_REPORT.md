# Graph Report - lotus  (2026-11-27)

## Corpus Check
- Corpus is ~21,720 words - fits in a single context window. You may not need a graph.

## Summary
- 337 nodes · 588 edges · 25 communities (15 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 8 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- API and JSON storage
- Chat and persona UI
- Packages and lint config
- Product scope and workflow
- Voice cloning UI
- Landing page sections
- LLM prompting and inference
- Memory capture UI
- TypeScript compiler configuration
- Vercel deployment workflow
- Persona memory timeline
- ElevenLabs TTS integration
- App layout and navigation
- Response trust metadata
- Voice cloning proxy
- Conceptual data model
- PostCSS configuration
- Next.js guide requirement
- Outdated stack documentation
- Original media scope
- Document icon
- Globe icon
- Next.js wordmark
- Vercel mark
- Browser window icon

## God Nodes (most connected - your core abstractions)
1. `next` - 17 edges
2. `VoiceCloner()` - 16 edges
3. `compilerOptions` - 16 edges
4. `POST()` - 14 edges
5. `framer-motion` - 13 edges
6. `loadDb()` - 12 edges
7. `Memory` - 12 edges
8. `react` - 11 edges
9. `ChatPageInner()` - 10 edges
10. `VoiceSelector()` - 9 edges

## Surprising Connections (you probably didn't know these)
- `Sensitive-topic in-character redirects` --semantically_similar_to--> `Time boundary uncertainty and sensitive redirects`  [INFERRED] [semantically similar]
  PROJECT_STORY.md → fe/PRD.md
- `Memory-grounded age-specific personas` --semantically_similar_to--> `Synthesize life-stage persona`  [INFERRED] [semantically similar]
  PROJECT_STORY.md → fe/PRD.md
- `Single demo account without authentication` --semantically_similar_to--> `Authentication excluded from demo`  [INFERRED] [semantically similar]
  fe/PRD.md → README.md
- `No post-age events in persona` --semantically_similar_to--> `Time boundary uncertainty and sensitive redirects`  [INFERRED] [semantically similar]
  fe/CLAUDE.md → fe/PRD.md
- `Local JSON and media storage` --semantically_similar_to--> `Local JSON database`  [INFERRED] [semantically similar]
  PROJECT_STORY.md → README.md

## Import Cycles
- None detected.

## Communities (25 total, 10 thin omitted)

### Community 0 - "API and JSON storage"
Cohesion: 0.11
Nodes (36): ChatBody, POST(), GET(), GET(), GET(), POST(), GET(), POST() (+28 more)

### Community 1 - "Chat and persona UI"
Cohesion: 0.08
Nodes (31): ChatPage(), ChatPageInner(), chatStorageKey(), EnrichedMessage, loadMessages(), saveMessages(), PersonaPage(), ChatInput() (+23 more)

### Community 2 - "Packages and lint config"
Cohesion: 0.07
Nodes (34): eslintConfig, dependencies, framer-motion@^12.38.0, next@16.2.0, openai@^6.32.0, react@19.2.4, react-dom@19.2.4, devDependencies (+26 more)

### Community 3 - "Product scope and workflow"
Cohesion: 0.08
Nodes (24): Shared foundation read-only contract, Parallel isolated feature branches, No post-age events in persona, Build dev browser regression checklist, Capture age-tagged diary memories, Memory-grounded persona conversation, Synthesized voice playback, Time boundary uncertainty and sensitive redirects (+16 more)

### Community 4 - "Voice cloning UI"
Cohesion: 0.10
Nodes (18): fmtSecs(), MicIcon(), MicUploadIcon(), RecordState, SmallXIcon(), SubmitState, Tab, VideoIcon() (+10 more)

### Community 5 - "Landing page sections"
Cohesion: 0.13
Nodes (16): Home(), ctaLinks, FinalCtaSection(), ease, fadeUp, featurePills, HeroSection(), scaleIn (+8 more)

### Community 6 - "LLM prompting and inference"
Cohesion: 0.18
Nodes (18): assessInference(), extractTopics(), InferenceContext, inferenceToPromptBlock(), memoryMatchesTopics(), TOPIC_KEYWORDS, asString(), asStringArray() (+10 more)

### Community 7 - "Memory capture UI"
Cohesion: 0.18
Nodes (14): MemoriesPage(), emotionColors, formatDate(), MemoryCard(), DiaryState, MemoryForm(), clearDiary(), handleSubmit() (+6 more)

### Community 8 - "TypeScript compiler configuration"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 9 - "Vercel deployment workflow"
Cohesion: 0.12
Nodes (15): runs-on, steps, VERCEL_ORG_ID, VERCEL_PROJECT_ID, jobs, deploy, name, on (+7 more)

### Community 10 - "Persona memory timeline"
Cohesion: 0.26
Nodes (13): buildDiaryTimeline(), buildKeyMemory(), buildLifeStageNarrative(), buildStructuredPersona(), formatDate(), formatDateShort(), getLifeStageProfile(), inferEmotionalTendencies() (+5 more)

### Community 11 - "ElevenLabs TTS integration"
Cohesion: 0.33
Nodes (9): Body, POST(), GET(), defaultVoiceId(), ElevenLabsVoice, isElevenLabsConfigured(), listVoices(), synthesizeSpeech() (+1 more)

### Community 12 - "App layout and navigation"
Cohesion: 0.28
Nodes (6): geistMono, geistSans, metadata, RootLayout(), links, Nav()

### Community 13 - "Response trust metadata"
Cohesion: 0.43
Nodes (7): ConfidenceLevel, buildDefaultReasoningNote(), buildSafetyResponse(), EnrichedResponse, isConfidenceLevel(), parseModelResponse(), toSpeechText()

### Community 15 - "Conceptual data model"
Cohesion: 0.67
Nodes (3): Conversation conceptual model, Memory conceptual model, Persona conceptual model

## Knowledge Gaps
- **23 isolated node(s):** `Confidence and reasoning metadata`, `Multi-user cloud sync roadmap`, `Next.js 16 React 19 stack`, `OpenAI GPT-4o persona and chat`, `ElevenLabs TTS and cloning` (+18 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 124 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `API and JSON storage` to `Chat and persona UI`, `Packages and lint config`, `Landing page sections`, `ElevenLabs TTS integration`, `App layout and navigation`, `Voice cloning proxy`?**
  _High betweenness centrality (0.199) - this node is a cross-community bridge._
- **What connects `Confidence and reasoning metadata`, `Multi-user cloud sync roadmap`, `Next.js 16 React 19 stack` to the rest of the system?**
  _23 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `API and JSON storage` be split into smaller, more focused modules?**
  _Cohesion score 0.10730804810360776 - nodes in this community are weakly interconnected._
- **Why does `framer-motion` connect `Memory capture UI` to `Chat and persona UI`, `Packages and lint config`, `Landing page sections`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Should `Chat and persona UI` be split into smaller, more focused modules?**
  _Cohesion score 0.08139534883720931 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Chat and persona UI` to `Packages and lint config`, `Voice cloning UI`, `Memory capture UI`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Should `Packages and lint config` be split into smaller, more focused modules?**
  _Cohesion score 0.07301587301587302 - nodes in this community are weakly interconnected._

## Audit provenance and graph limits

- AST extraction is deterministic. Semantic extraction used session agents, no external Gemini call. Agent token usage was not exposed; zeros in automated token fields are placeholders, not measured zero usage.
- Five SVG assets were inspected as vector source, without rendered vision inspection.
- Health diagnostics: 1 dangling-endpoint edge, 1 self-loop, 17 same-endpoint edge collapses. Graph is a navigation aid; security findings were verified against source. See GRAPH_HEALTH.txt.
- graphify-out/ was written into the working tree and is not ignored; review generated artifacts before committing.
- Audit findings and validation: see SECURITY_REVIEW.md in this directory.

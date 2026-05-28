# Graph Report - .  (2026-05-28)

## Corpus Check
- Corpus is ~11,896 words - fits in a single context window. You may not need a graph.

## Summary
- 139 nodes · 237 edges · 19 communities (13 shown, 6 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 17 edges (avg confidence: 0.81)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Quiz Session Logic|Quiz Session Logic]]
- [[_COMMUNITY_Project Documentation|Project Documentation]]
- [[_COMMUNITY_Categories UI|Categories UI]]
- [[_COMMUNITY_Auth & Dashboard|Auth & Dashboard]]
- [[_COMMUNITY_UI Components|UI Components]]
- [[_COMMUNITY_Dictionary Lookup|Dictionary Lookup]]
- [[_COMMUNITY_Supabase Client|Supabase Client]]
- [[_COMMUNITY_Icon Assets|Icon Assets]]
- [[_COMMUNITY_Vercel Logo|Vercel Logo]]
- [[_COMMUNITY_Next.js Logo|Next.js Logo]]
- [[_COMMUNITY_Globe Icon|Globe Icon]]

## God Nodes (most connected - your core abstractions)
1. `cn()` - 16 edges
2. `Jiggly Garden` - 14 edges
3. `createClient()` - 9 edges
4. `Supabase` - 6 edges
5. `handleSearch()` - 5 edges
6. `Badge()` - 5 edges
7. `Input()` - 5 edges
8. `SelectValue()` - 4 edges
9. `SelectTrigger()` - 4 edges
10. `SelectContent()` - 4 edges

## Surprising Connections (you probably didn't know these)
- `graphify skill` --analyzes--> `Jiggly Garden`  [INFERRED]
  CLAUDE.md → README.md
- `Next.js Agent Rules` --warns_about--> `Next.js 14+`  [INFERRED]
  AGENTS.md → README.md
- `handleSearch()` --calls--> `lookupEnglish()`  [INFERRED]
  src/app/(dashboard)/dictionary/page.tsx → src/lib/api/dictionary.ts
- `handleSearch()` --calls--> `lookupLongdo()`  [INFERRED]
  src/app/(dashboard)/dictionary/page.tsx → src/lib/api/longdo.ts
- `handleSearch()` --calls--> `translateToThai()`  [INFERRED]
  src/app/(dashboard)/dictionary/page.tsx → src/lib/api/longdo.ts

## Communities (19 total, 6 thin omitted)

### Community 0 - "Quiz Session Logic"
Cohesion: 0.1
Nodes (9): generateQuestions(), handleNext(), saveQuizScore(), shuffleArray(), Progress(), SelectContent(), SelectItem(), SelectTrigger() (+1 more)

### Community 1 - "Project Documentation"
Cohesion: 0.12
Nodes (21): Next.js Agent Rules, graphify skill, Bilingual Dictionary, categories table, Custom Categories, Dictionary API.dev, flashcard_progress table, Flashcards (+13 more)

### Community 2 - "Categories UI"
Cohesion: 0.18
Nodes (9): fetchCategories(), handleCreateCategory(), handleDeleteCategory(), fetchData(), handleDeleteWord(), Badge(), Dialog(), DialogTrigger() (+1 more)

### Community 3 - "Auth & Dashboard"
Cohesion: 0.14
Nodes (3): createClient(), DropdownMenu(), DropdownMenuTrigger()

### Community 5 - "Dictionary Lookup"
Cohesion: 0.42
Nodes (5): lookupEnglish(), lookupLongdo(), translateToThai(), checkIfSaved(), handleSearch()

## Knowledge Gaps
- **13 isolated node(s):** `shadcn/ui`, `Tailwind CSS`, `Supabase Auth`, `Lucide React`, `words table` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `UI Components` to `Quiz Session Logic`, `Categories UI`, `Auth & Dashboard`, `Landing Page`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Why does `createClient()` connect `Auth & Dashboard` to `Quiz Session Logic`, `Categories UI`, `Dictionary Lookup`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `Supabase` (e.g. with `words table` and `categories table`) actually correct?**
  _`Supabase` has 5 INFERRED edges - model-reasoned connections that need verification._
- **Are the 3 inferred relationships involving `handleSearch()` (e.g. with `lookupEnglish()` and `lookupLongdo()`) actually correct?**
  _`handleSearch()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `shadcn/ui`, `Tailwind CSS`, `Supabase Auth` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Quiz Session Logic` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Should `Project Documentation` be split into smaller, more focused modules?**
  _Cohesion score 0.12 - nodes in this community are weakly interconnected._
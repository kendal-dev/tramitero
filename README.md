# Tramitero

A local dashboard to track paperwork with institutions (enrollment, course
transfers, scholarships, graduation) and keep evidence of every answer: who
said what, and when.

> 🇪🇸 *Tramitero: un tablero local para seguir trámites universitarios y
> guardar quién respondió y cuándo. Hecho en un día con Kiro.*

## The problem

University students in Bolivia file requests and often get no answer. When
they push back, they have no evidence: only memories of conversations with no
date and no name. That gap can cost whole semesters.

## What it does today

- **Create a procedure** with type, office, description, expected deadline
  and reference number.
- **Log every answer.** An answer cannot be saved without the **date**, the
  **name of the person who answered** and **what they said**.
- **Status per procedure** (pending, in progress, resolved, rejected,
  expired), set by hand from the detail view.
- **Detail view** with the timeline of answers for each procedure.
- **Dashboard** with summary counters, filters by status and type, and search.
- **No backend, no login, no internet.** Data lives in the browser's
  `localStorage`.

## Run it

```bash
npm install
npm run dev
```

```bash
npm run build   # builds with no TypeScript errors
```

No environment variables needed.

## Built with Kiro, in one day

I built this on **29 August 2026, at AWS Community Day Bolivia** (Santa Cruz),
in a build challenge run by the Kiro team, using Kiro's **spec-driven
workflow**. Everything Kiro used is in [`.kiro/`](.kiro):

- **Steering** (`.kiro/steering/`): `product.md` (the problem and the one
  non-negotiable rule: every answer has an author and a date), `structure.md`
  (folders and code conventions) and `tech.md` (stack and libraries allowed).
- **Spec** (`.kiro/specs/tramitero-v1/`): `requirements.md` (7 requirements in
  EARS notation, 40 numbered acceptance criteria), `design.md` (data model and function
  contracts) and `tasks.md` (14 implementation tasks).
- [`PROMPTS.md`](PROMPTS.md): the exact prompt chain I used, in order, to
  spend as few credits as possible.

## Spec vs. what got built

The spec was more ambitious than what I finished that day. Being honest about
the gap:

| From the spec | Status |
|---|---|
| Create procedures and log answers with required author and date | ✅ Built |
| Timeline per procedure | ✅ Built |
| Dashboard with counters and filters | ✅ Built |
| Automatic traffic light (green / yellow / red by days without an answer) | ⬜ Not yet: status is set by hand |
| "Push this today" panel with the single most stalled procedure | ⬜ Not yet |
| Export to JSON and copy a summary to the clipboard | ⬜ Not yet |
| Pure functions in `lib/calculos.ts` and a Kiro hook that checks them | ⬜ Not yet |

The tasks in `tasks.md` are the roadmap for the rest.

## Stack

React 18 · TypeScript · Vite · Tailwind CSS v4 · React Router · date-fns.
Code and UI are in Spanish (es-BO).

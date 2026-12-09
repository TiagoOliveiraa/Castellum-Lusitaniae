<!--
Sync Impact Report
- Version change: 1.1.0 -> 1.2.0 (MINOR: new principle VII for taste-skill design guidance)
- Added principles:
  - I. Test-Driven Development (NON-NEGOTIABLE)
- Renumbered principles (content unchanged):
  - I. Strict TypeScript → II. Strict TypeScript
  - II. Functional Components, Hooks & Existing Conventions → III. (same title)
  - III. Every New Component and Hook Is Tested → IV. (same title)
  - IV. No New Dependencies Without Approval → V. (same title)
  - V. No Secrets in the Repository → VI. (same title)
- Cross-references to principle numbers in Known Deviations and Quality Gates updated to match.
- Added sections: none
- Removed sections: none
- Deferred TODOs:
  - TODO(REACT_VERSION): stated stack is React 18, package.json installs react ^19.2.5.
  - Codebase conflicts recorded under "Known Deviations" (strict mode off, component testing
    tooling absent, .env not git-ignored).
-->

# Castellum Constitution

Castle visit gamification: players discover, visit and "conquer" Portuguese castles, earning XP,
titles, quests and achievements.

## Core Principles

### I. Test-Driven Development (NON-NEGOTIABLE)

- From 2026-11-27 onward, all work MUST follow TDD: before any task is implemented, its tests
  MUST be written first.
- The cycle is Red → Green → Refactor: write the test, run it and confirm it fails for the
  expected reason, write the minimum code to make it pass, then refactor with tests green.
- Implementation code for a task MUST NOT be written before that task's failing tests exist;
  in `tasks.md`, test tasks MUST precede the implementation tasks they cover.

Rationale: writing tests first pins down the expected behaviour of game rules and UI before
code exists, and keeps the test suite a complete specification of the product.

### II. Strict TypeScript

- All source code MUST be TypeScript compiled with `"strict": true`.
- `any` (explicit, or via `as any`) MUST NOT be used unless the same line or the line above carries
  a comment explaining why a precise type is not possible.
- Domain types MUST come from `src/store/types.ts` (re-exported by `src/store/index.ts`) rather than
  being redeclared locally.

Rationale: game state, the castle dataset and the UI share the same shapes; strict typing catches
mismatches at build time instead of in a player's saved progress.

### III. Functional Components, Hooks & Existing Conventions

- UI MUST be written as function components; class components MUST NOT be added. Shared logic MUST
  be extracted into hooks (`use*`).
- New code MUST follow the existing folder layout:
  - `src/pages/` — route pages, one `PascalCase.tsx` per page, re-exported from `src/pages/index.ts(x)`
  - `src/components/` — reusable components, `PascalCase.tsx`
  - `src/layouts/` — route layouts, `PascalCase.tsx`
  - `src/hooks/` — custom hooks, `useCamelCase.ts`
  - `src/store/` — Zustand stores, `use<Name>Store.ts`, exported from `src/store/index.ts`
  - `src/utils/` — pure helpers, `camelCase.ts`, with tests alongside as `*.test.ts`
  - `src/data/` — static JSON data; `src/assets/` — SVG/images
- Components and hooks MUST use named exports (`export const Name = () => …`); `App.tsx` is the
  only default export.

Rationale: a single, predictable structure keeps the codebase easy to navigate for a small team.

### IV. Every New Component and Hook Is Tested

- Every new component and every new hook MUST ship with at least one Vitest test in the same
  change, placed next to it as `<Name>.test.tsx` / `<useName>.test.ts`.
- Changes to pure game logic in `src/utils/` (XP, levels, titles, quests, achievements) MUST add
  or update the matching `*.test.ts`.
- Existing untested components and hooks are not retroactively blocking, but a substantive change
  to one SHOULD add a test for it.

Rationale: progression rules and visit flows are the product; tests keep them correct as they
are tuned.

### V. No New Dependencies Without Approval

- Adding any package to `dependencies` or `devDependencies` MUST be approved by a project
  maintainer before it is merged, and the reason MUST be stated in the feature plan or PR.
- Prefer the existing stack (React Router, Zustand, Radix Themes, styled-components,
  Leaflet/react-leaflet, lucide-react, Vitest) before proposing something new.
- Major-version upgrades of existing dependencies follow the same approval rule.

Rationale: every dependency adds bundle size, upgrade work and supply-chain risk.

### VI. No Secrets in the Repository

- Secrets, API keys, tokens and credentials MUST NOT be committed or hardcoded in source, config
  or data files.
- Any configuration value that is environment-specific MUST be read from environment variables
  (Vite `import.meta.env.VITE_*`) defined in git-ignored `.env*` files; only a `.env.example` with
  placeholder values MAY be committed.
- Remember that every `VITE_*` value is bundled into the public client; true secrets MUST NOT be
  placed there at all.

Rationale: this is a client-only app whose bundle and repository are effectively public.

### VII. Frontend Design Follows the taste-skill

- All UI design and implementation (components, pages, layouts, styling and visual effects) MUST follow the `design-taste-frontend` skill (`.claude/skills/design-taste-frontend/SKILL.md`).
- The skill MUST be applied during `/speckit-implement` and whenever UI is written or changed. Plans and tasks that introduce UI SHOULD reference it.
- Where the skill recommends a library that is not already in the stack, Principle V applies: no dependency may be added without maintainer approval.
- Where the skill conflicts with an existing convention in this constitution (e.g. styled-components, Radix Themes), this constitution wins and the deviation MUST be recorded in the plan's Complexity Tracking section.

Rationale: consistent, deliberate visual design across the app is part of the product; the skill keeps UI decisions uniform instead of ad hoc.

## Technology Stack & Constraints

- Language: TypeScript (`~6.0`), bundled with Vite.
- UI: React — TODO(REACT_VERSION): the requested stack is React 18, but `package.json` declares
  `react`/`react-dom` `^19.2.5`. Until resolved, the version in `package.json` is what runs.
- Routing: React Router; state: Zustand with `persist` (localStorage, `castellum-*` keys);
  UI: Radix Themes, styled-components, lucide-react; maps: Leaflet / react-leaflet.
- Tests: Vitest. Formatting: Prettier (`.prettierrc`); linting: ESLint (`eslint.config.js`).
  These configs MUST NOT be weakened to make code pass.

### Known Deviations (to be resolved)

- `tsconfig.app.json` and `tsconfig.node.json` do not set `"strict": true` (violates Principle II).
- Principles I and IV require component tests, but Vitest runs with `environment: 'node'` and no DOM /
  React testing library is installed; enabling it requires new dev dependencies (Principle V
  approval).
- No existing component, page or hook (`Navbar`, `RootLayout`, pages, `useLocalStorage`) has a
  test; only `src/utils/xp.test.ts` exists.
- `.gitignore` covers `*.local` but not `.env` (Principle VI).
- `src/pages/NotFound.tsx` uses `export function` while other components use `export const`.

## Development Workflow & Quality Gates

- A change is not done until these pass locally with no errors:
  - `npm run lint`
  - `npm run test`
  - `npm run build` (runs `tsc -b`, the only gate that enforces Principle II)
- `npm run format:check` SHOULD pass; run `npm run format` to fix.
- Work happens on feature branches (`NNN-short-description`) and reaches `master` via pull
  request with at least one review.
- Non-trivial features follow the Spec Kit flow (`/speckit-specify` → `/speckit-plan` →
  `/speckit-tasks` → `/speckit-implement`); each plan MUST include a Constitution Check.

## Governance

- This constitution supersedes other project conventions; conflicts are resolved in its favour
  until it is amended.
- Amendments are made by pull request editing `.specify/memory/constitution.md`, stating the
  reason, and approved by a maintainer.
- Versioning is semantic: MAJOR for removing or redefining a principle, MINOR for adding a
  principle/section or materially expanding guidance, PATCH for wording and clarifications.
- Every PR review MUST check compliance with these principles; any justified deviation MUST be
  recorded in the plan's Complexity Tracking section.

**Version**: 1.2.0 | **Ratified**: 2026-11-27 | **Last Amended**: 2026-12-09

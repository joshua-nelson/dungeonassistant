# Repository Guidelines

## Project Structure & Module Organization
This repository is a Next.js 15 + TypeScript app using the App Router. Route files live under `app/`; feature pages include `app/campaigns`, `app/characters`, `app/sessions`, and `app/encounters`. Reusable UI belongs in `components/`, with base primitives in `components/ui/`. Shared helpers live in `lib/`, state in `store/`, types in `types/`, and Supabase clients/middleware in `utils/supabase/`. Database changes belong in `supabase/migrations/`.

## Build, Test, and Development Commands
- `npm install`: install dependencies.
- `npm run dev`: start the local dev server with Turbopack.
- `npm run build`: create a production build and catch type/build regressions.
- `npm run start`: serve the production build locally.
- `npm run lint`: run the Next.js ESLint checks.

Run `npm run lint` and `npm run build` before opening a PR.

## Coding Style & Naming Conventions
Use TypeScript with strict typing and the `@/*` import alias from `tsconfig.json`. Follow the existing style: double quotes, semicolons, and 2-space indentation in JSX/TSX. Prefer `PascalCase` for React components (`CampaignList.tsx`), `camelCase` for functions and variables, and descriptive route names under `app/`. Keep Supabase access in server actions or `utils/supabase/*`; avoid scattering client setup across features. Tailwind is the styling layer, with shared tokens in `app/globals.css` and `tailwind.config.ts`.

## Testing Guidelines
There is no dedicated test runner configured in this checkout yet. Until one is added, treat `npm run lint` and `npm run build` as required checks and manually verify the affected flows in the browser. When making code changes that affect user-visible behavior, use Playwright when practical to verify the updated flow locally instead of relying on static inspection alone. For database work, test against the relevant pages and confirm migration files apply cleanly and stay ordered, for example `supabase/migrations/003_add_notes.sql`.

## Commit & Pull Request Guidelines
Git history is not available in this workspace snapshot, so follow short, imperative commit subjects such as `Add session notes autosave`. Keep commits focused. PRs should include:
- a brief summary of user-visible changes
- linked issue or task reference when available
- screenshots or short recordings for UI changes
- notes for new env vars, migrations, or Supabase schema updates

## Security & Configuration Tips
Local configuration lives in `.env.local`. Do not commit secrets or service-role keys. If you change auth, middleware, or Supabase access patterns, document the required env vars and any migration dependencies in the PR.

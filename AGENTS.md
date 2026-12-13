<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## SYNAPSE development

- Read PROJECT_CONTEXT.md, ROADMAP.md and DESIGN_SYSTEM.md before starting. Keep them current when requirements, milestones or reusable styles change.
- Work within the requested phase. Keep example accounts, university references and metrics clearly labeled as simulated. Use account sessions. Never select identity from a URL.
- Keep TypeScript strict. Next.js App Router delegates routes to Workspace. The legacy demo URLs redirect without choosing a user. DemoProvider subscribes to lib/storage.ts using useSyncExternalStore. Keep the initial server render neutral until browser storage loads.
- lib/data.ts contains the Zod schema, types and shared visibility selectors. lib/seed.ts creates the fictional graph. lib/actions.ts enforces mutations and lib/engineering.ts defines taxonomy suggestions, template data and matching. Check both the visual controls and the action or selector before enabling a permission.
- Mutate only a transaction copy via save. Use shared IDs and derived counts. Preserve access checks for student profiles, search, assignments and drafts. Version storage changes, plan for old snapshots and never reset a real browser during testing.
- Use the existing Radix, button, form, list, status and profile components. Check keyboard use and narrow layouts. Keep the dashboard, profiles, notifications and directories consistent after every change.
- Use Node 22 or 24 with npm ci and npm run dev. Before delivery run npm run lint, npm run typecheck, npm test and npm run build.
- Run npm start followed by npm run smoke, npm run journeys, npm run extras and npm run refinement in another terminal. Tests use isolated Chromium contexts. BASE_URL and CHROMIUM_PATH override local defaults. Run npm run capture against a production server to regenerate the 18 isolated gallery captures. Rebuild before serving a changed asset list.
- Preserve the additive v2 migration. Never use a route, form payload or saved record to decide which person is signed in. Inquiries and saved items require action-level permission checks. Changes to commercial statuses must preserve the one-active-inquiry rule and department ownership.
- The progress tracker reads request and team records through progress(). Keep match() as the only source of score contributions for cards, dashboards and comparison. Approval or assignment must never be based on a score.
- Maintain DEMO_GUIDE.md as the source for /guide and the download. Keep screenshots out of product navigation. Ensure tests use a fresh Playwright context and keep any private preview source archive out of production deployments.

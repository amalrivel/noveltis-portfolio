<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Portfolio conventions
Read docs/PRD.md and the relevant PLAN before edits. Reuse local UI first, then search the official shadcn registry and examples via MCP. Adapt or compose existing components. Ask before building any new standalone custom UI, explaining alternatives and maintenance. Semantic HTML and Next.js page composition are allowed.
Use Tailwind tokens, Server Components by default, DRY, KISS and YAGNI. Extract reused logic into focused files. Use English identifiers and English comments for core functions, special cases and limitations. Use PascalCase components/types, camelCase functions/variables, UPPER_SNAKE_CASE constants and kebab-case files. Indonesian visitor copy.
Keep raw CV and private data out of the repository. Require owner review before publication. Check lint, types, tests, export and visual changes. Update plan checklists with evidence and blockers.
Follow the [Next.js markup and navigation conventions](docs/PLAN-04-development.md#konvensi-nextjs-app-router) for route links, native fragments, images and JSON-LD.

## Session handoff
- Start project work with docs/STATUS.md and git status --short. Check the relevant diff, PRD requirements, active plan and affected files. Verify stale claims against the working tree. Preserve unrelated edits.
- Before ending or handing off work that changes progress, decisions, verification or blockers, refresh docs/STATUS.md in Indonesian. Replace outdated entries. Skip routine Q&A and no-change sessions.
- Keep one short snapshot with date, active scope, verified results, partial or untested work, blockers and owners, and the next concrete action. Link to the plan for details. Never copy private data, credentials or chat transcripts.
- Keep acceptance evidence in the relevant plan, durable requirements in the PRD and design decisions in DESIGN.md. For parallel work, the integrating agent reconciles the snapshot after reviewing each contribution.

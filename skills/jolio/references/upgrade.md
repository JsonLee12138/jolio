# Upgrading Installed `@jolio` Components

Jolio ships source files via the shadcn Registry rather than a bundled npm runtime, so upgrades are diff-and-merge operations.

## Workflow

1. **Confirm a clean baseline**: ensure `git status` is clean (work on a branch) and current typecheck/build pass before touching files.
2. **Inventory installed items**: locate Jolio files under the host aliases from `components.json` (`ui`, `ai`, `cms`, `hooks`, `lib`).
3. **Preview upstream changes before writing** (note: `shadcn diff` is deprecated in shadcn v4; use `add --diff` / `--dry-run`):
   ```bash
   pnpm dlx shadcn@latest add @jolio/button --dry-run
   pnpm dlx shadcn@latest add @jolio/button --diff
   ```
4. **Classify each component file**:
   - **Pristine** (diff shows only upstream Jolio changes): safe to overwrite with `shadcn@latest add @jolio/<item> --overwrite`.
   - **Locally customized** (diff includes host business logic/props): never blind-overwrite. Replay host edits onto the updated upstream source, or extract custom logic into a thin wrapper component.
   - **Theme tokens**: skip overwriting `@jolio/theme` if customized; keep all theme overrides in Tailwind CSS or `uno.config.*`.
5. **Sync companion & transitive files**:
   - Confirm companion CSS Modules (`button.module.css`, `trace.module.css`, `scroll-fade.module.css` and their `.d.ts` files) are copied alongside updated components.
   - Check `https://jolio.jsonlee12138.com/r/registry.json` for newly added `registryDependencies` (such as `use-animated-icon`, `animated-icons`, `options`, `scroll-fade`) and npm `dependencies` (`@base-ui/react`, `@animate-ui/react`, `@animateicons/react`, `motion`).
6. **Verify**:
   - Run the host's typecheck, lint, tests, and production build.
   - Commit logical upgrade batches and report any skipped or manually merged components explicitly.

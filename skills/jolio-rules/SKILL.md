---
name: jolio-rules
description: Install, update, or remove a minimal idempotent Jolio UI rule block wrapped in HTML comment markers inside project instruction files (AGENTS.md, CLAUDE.md, .cursor/rules, .agents/rules) so coding agents route UI work to the jolio skill (写入项目规则、生成 Jolio 规则).
---

# Jolio Project Rules

Optionally register a tiny, idempotent routing block in a host project's agent instruction file. Do **not** copy full Jolio docs into the rule file—point to the `jolio` skill so rules never drift.

## Workflow

1. **Detect target file(s)**:
   - If the user names a path, use it.
   - Otherwise inspect existing instruction files in priority order: `AGENTS.md`, `CLAUDE.md`, `.agents/rules/`, `.cursor/rules/`, `.github/copilot-instructions.md`.
   - Reuse the project's existing rule file(s); if none exist, create `AGENTS.md`.
2. **Edit strictly between markers (idempotent)**:
   - Delimiters: `<!-- jolio:start -->` and `<!-- jolio:end -->`.
   - If both markers already exist, replace **only** the block from `<!-- jolio:start -->` through `<!-- jolio:end -->`.
   - If absent, append the block after one blank line.
   - If the user asks to remove Jolio rules, delete only the marker block and collapse the extra blank line.
   - Never modify, reorder, or reformat any user text outside the markers.
3. **Minimal block template**:

```markdown
<!-- jolio:start -->

## Jolio UI Rules

- Invoke the `jolio` skill when building, modifying, theming, or upgrading UI in this project (and `jolio-migrate` when migrating legacy components).
- Prefer installed or registry `@jolio` components (`ui`, `cms`, `ai`) over hand-rolled markup.
- Customize theme tokens only in Tailwind or UnoCSS config (`uno.config.*` / theme CSS); never edit generated component CSS.
- Follow Jolio animated-icon rules (`useAnimatedIcon`): default viewport-entry + button hover, never animate refresh/reset/retry icons on hover.

<!-- jolio:end -->
```

4. **Verify**:
   - Confirm exactly one `<!-- jolio:start -->` and one `<!-- jolio:end -->` exist (or zero when removing).
   - Confirm surrounding user rules are untouched and no duplicate Jolio blocks remain.

# Indexed Frontend Design

A lean, index-driven Agent Skill for building and reviewing frontend UI with a named design atlas, closed design tokens and real rendered visual checks.

**Core idea:** do not dump a huge design spec or prewritten component code into `SKILL.md`. Instead, give every style, motion, component and layout a stable name/ID. A prompt can say `ST-02 Ink + MO-08 Toast Slide + CP-01 UiToast`, and the agent looks up only those entries, opens only their source files, then verifies the rendered page with Playwright screenshots.

## Why this exists

- **Small initial context:** `SKILL.md` stays short and acts as a router; detailed rules live in lazily loaded references.
- **Name-based prompting:** use IDs such as `ST-02`, `MO-08`, `CP-01`, `LY-01` instead of repeating long visual descriptions.
- **Closed, auditable tokens:** spacing, radius, type, component sizes, breakpoints and colors live in one token source; raw values are detected and rejected.
- **Real rendered verification:** static lint plus four viewports, two themes, full-page screenshots and DOM/contrast/touch-target/alignment checks via Playwright.
- **No mystery bundle:** all scripts are plain Node/shell files in this repository; review them before running.

## What's included

```text
SKILL.md                       Lean router (when to use -> resolve names -> edit -> verify)
agents/openai.yaml             Codex UI metadata
scripts/
  atlas-lookup.mjs             Token-saving lookup by ID / name / alias
  build-tokens.mjs             Validate DESIGN.tokens.json and generate design-tokens.css
  build-atlas-data.mjs         Validate atlas.manifest.json and generate atlas.data.js
  design-check.mjs             Static token/a11y audit + Playwright render audit
  install-skill.sh             Link the skill for shared Agent Skills / Claude Code / Codex
  run-with-codex.sh            Optional read-only Codex second-pass review
references/
  official-sources.md          Extracted facts from six official design systems + selection tree
  token-contract.md            Closed scales, naming, component mapping, native/Compose notes
  visual-qa.md                 Screenshot acceptance checklist and fix matrix
  codex-review-prompt.md       Generic review prompt for run-with-codex.sh
assets/
  starter/                     Ready-to-copy starter profile (tokens, CSS, motion, atlas, page)
  selftest/                    Fixtures used by design-check.mjs --selftest
```

## Install

### Via the skills CLI (recommended)

```bash
npx skills add <OWNER>/indexed-frontend-design
```

Replace `<OWNER>` with the GitHub owner of this repository (shown in the repository URL). The same command is used by the open skills ecosystem and works with Claude Code, Codex, Cursor and other supported agents.

### Manual install

```bash
git clone https://github.com/<OWNER>/indexed-frontend-design.git
cd indexed-frontend-design
bash scripts/install-skill.sh
```

`install-skill.sh` links the skill into `~/.agents/skills/`, `~/.claude/skills/` and `~/.codex/skills/` (and `<project>/.claude/skills/` when run from inside a project). Restart your agent session after installing.

## Quick start

1. Copy the contents of `assets/starter/` into your project root:

   ```text
   DESIGN.tokens.json
   design-tokens.css
   design-system.css
   design-motion.css
   design.config.json
   atlas.manifest.json
   atlas.data.js
   index.html
   ```

2. From the project root, run the scripts using the skill directory path:

   ```bash
   node "<skill-dir>/scripts/build-tokens.mjs" --root .
   node "<skill-dir>/scripts/build-atlas-data.mjs" --root .
   node "<skill-dir>/scripts/design-check.mjs" --root .
   ```

3. Open `.design/reports/design-check-latest.md` and `.design/screenshots/`.

The starter is an opinionated **Apple HIG × Material Design 3** profile (paper/ink themes, closed spacing/radius/type scales). You can replace it with your own `DESIGN.tokens.json` and atlas as long as the scripts' contracts are respected.

## How name lookup works

```bash
node "<skill-dir>/scripts/atlas-lookup.mjs" "MO-08" --root <project-root>
node "<skill-dir>/scripts/atlas-lookup.mjs" "UiCalendar" --root <project-root>
node "<skill-dir>/scripts/atlas-lookup.mjs" --list --category component --root <project-root>
```

The lookup prints only the matched entry's summary, source files, spec reference, code references and demo anchor. The agent opens those files and nothing else.

Starter ID prefixes:

| Prefix | Category | Starter examples |
|---|---|---|
| `ST` | Styles / token presets | `ST-01 Paper 宣纸`, `ST-02 Ink 墨夜` |
| `MO` | Named motion presets | `MO-08 Toast Slide 消息滑入` |
| `CP` | Components | `CP-01 UiToast 消息提示` |
| `LY` | Layouts | `LY-01 Container & Section 容器与区块` |

Example prompts:

```text
Use ST-02 Ink + MO-08 Toast Slide to build the save-feedback state.
Create a settings page with LY-01 Container & Section and CP-01 UiToast.
Review this page with the visual QA checklist and fix contrast, spacing and mobile overflow.
```

## Commands

| Purpose | Command |
|---|---|
| Generate/validate tokens | `node "<skill-dir>/scripts/build-tokens.mjs" --root <project>` |
| Validate token sync | `node "<skill-dir>/scripts/build-tokens.mjs" --check --root <project>` |
| Validate atlas + emit data | `node "<skill-dir>/scripts/build-atlas-data.mjs" --root <project>` |
| Lookup by ID/name | `node "<skill-dir>/scripts/atlas-lookup.mjs" "MO-08" --root <project>` |
| Static audit only | `node "<skill-dir>/scripts/design-check.mjs" --root <project> --static-only` |
| Full audit + screenshots | `node "<skill-dir>/scripts/design-check.mjs" --root <project>` |
| Audit one page | `node "<skill-dir>/scripts/design-check.mjs" --root <project> --file <page.html> --theme paper,ink` |
| Checker self-test | `node "<skill-dir>/scripts/design-check.mjs" --selftest` |
| Optional Codex review | `bash "<skill-dir>/scripts/run-with-codex.sh" --root <project>` |

Exit codes: `0` no errors; `1` errors; `2` `--strict` with warnings.

## What `design-check.mjs` checks

**Static:** raw spacing/radius/font-size/line-height/component-size/color/shadow/border values; unapproved media-query breakpoints; unknown CSS variables; missing viewport meta, language, image alt and `:focus-visible`.

**Rendered (Playwright/Chrome):**

- full-page screenshots at `320×568`, `375×812`, `768×1024`, `1440×900` (configurable) in `paper` and `ink`
- horizontal overflow, clipped content and off-screen elements
- computed spacing, radii, font sizes, line heights and control heights against token whitelists
- heading uniqueness, level skips and size ordering
- WCAG contrast (normal and large text)
- touch-target minimum (44px; inline text links exempt)
- container/child alignment and section/card padding
- prose line length, accessible names/labels/alt, runtime console/page errors

No browser is available: `--static-only` still works; the skill instructs the agent to state clearly that screenshots were not produced.

## Optional Codex review

`run-with-codex.sh` runs `codex exec` read-only with a temporary `CODEX_HOME` and writes the review to `.design/verification/codex-review.md`. It requires the Codex CLI and auth, does not send project files anywhere except the configured model endpoint, and never fabricates a pass when quota/network blocks it.

## Design profile and customization

The starter enforces closed sets:

- space: `0/4/8/12/16/24/32/40/48/64/80/96/128/160px`
- radius: `0/4/8/12/16/24/9999px`
- font sizes: `12/13/14/16/18/22/28/36/48px`
- control heights: `36/44/48/56px`
- breakpoints: `0/600/840/1200/1600px`

To extend a scale intentionally, edit `DESIGN.tokens.json`, update the approved sets and checks in `scripts/build-tokens.mjs`, update `references/token-contract.md`, then run `build-tokens.mjs --check` and `design-check.mjs`.

## Requirements

- Node.js 20+ (Node 22 recommended)
- For rendered checks: Playwright and Google Chrome/Chromium (e.g. `npm i -D playwright` and install Chrome, or have a global Playwright installation)
- Optional: Codex CLI (`@openai/codex`) for `run-with-codex.sh`
- No Python or framework dependency is required; pages are plain HTML/CSS/JS by default

## Privacy and security

- No telemetry, analytics, remote fonts, CDN scripts or network calls in the audit/lookup/token scripts.
- `design-check.mjs` launches a local browser and writes screenshots/reports only under `<project>/.design/`.
- `run-with-codex.sh` is the only optional network step and uses the local Codex CLI/auth you already configured; it copies auth into a temporary `CODEX_HOME` that is deleted on exit.
- `install-skill.sh` creates symlinks in your home directory; use `--help` first and inspect the script.
- The repository contains no API keys, credentials, personal email addresses or private project data. Always review `scripts/` and `assets/` before running in a sensitive environment.

## Verification

The public package is checked with:

- `build-tokens.mjs --check` on the starter profile
- `build-atlas-data.mjs --check` on the starter atlas (5 entries, 4 categories)
- `design-check.mjs --selftest` → 13/13 violation classes detected
- full `design-check.mjs` on the starter page → PASS, 0 errors / 0 warnings, 8 renders (2 themes × 4 viewports)
- manual privacy scan for local paths, private project names, emails, tokens and credentials

## License and attribution

MIT — see [LICENSE](./LICENSE).

The design-system rules in `references/official-sources.md` summarize publicly available official documentation from Apple Human Interface Guidelines, Google Material Design 3, Microsoft Fluent 2, IBM Carbon, Atlassian Design System and Ant Design. All product names and trademarks belong to their respective owners; this project is not affiliated with or endorsed by those companies.

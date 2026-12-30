# Agent Guide: scratch-editor

This fork's `my-develop` branch also has required Android, Windows, Persian, and
offline behavior. Before merging an upstream update or changing its build,
storage, localization, or editor UI, read [CUSTOMIZATION_INVARIANTS.md](CUSTOMIZATION_INVARIANTS.md)
and preserve its contracts. [MY_DEVELOP_CHANGES.md](MY_DEVELOP_CHANGES.md) records
the detailed history and build commands.

Before checking or integrating upstream updates, read
[docs/UPSTREAM_UPDATE_GUIDE.md](docs/UPSTREAM_UPDATE_GUIDE.md). It defines the
required review/report-first process, approval scope, per-change adaptation,
customization checks, performance validation, safe builds and device testing.
A request to check for updates does not authorize applying them. Explain findings
before implementation and preserve the user's existing customization contracts.

The custom release workflow (`.github/workflows/custom-release.yml`) builds offline
Android assets and both Windows installers on GitHub when `my-develop` advances its
root package version or a `vX.Y.Z-fa.N` tag is pushed. Preserve this explicit exception
to the fork's manual-only general CI policy. It does not publish npm packages.

The server restore-point workflow (`.github/workflows/restore-point.yml`) is another
explicit exception: every push to `my-develop` creates a commit-specific GitHub tag
and source prerelease through the GitHub API on the runner. Do not create its tags
or archives locally, move existing restore tags, or promote snapshots to Latest.

This custom GUI intentionally excludes the tutorial system from source and every
build. Do not restore decks, cards, tutorial URL handling or tutorial-only exports
during upstream merges. Preserve sprite/backdrop/costume/sound libraries and shared
UI assets. `scripts/tutorial-removal-audit.json` in scratch-gui records each audited
removal; the optimized build verifier rejects the removed image hashes.

## AI-assisted development policy

See [CONTRIBUTING.AI.md](https://github.com/scratchfoundation/.github/blob/main/CONTRIBUTING.AI.md) for Scratch's
org-wide policy on AI-assisted contributions. The short version: human developers remain responsible for all code
they submit. Do not submit code you cannot explain and defend in a review.

## Agent defaults

Use these defaults unless the user asks otherwise:

1. Keep changes minimal and scoped to the user request. Do not refactor surrounding code, add features, or clean up
   style in areas you weren't asked to touch.
2. Do not preserve backward compatibility when it isn't required. When all callers are internal to a package,
   rename or restructure freely. All packages in this repo are published to npm and consumed externally, so treat
   each package's public exports as a contract and preserve compatibility unless explicitly told otherwise.
3. Write comments that explain the current code, not its history. Do not reference prior implementations,
   intermediate states, or what the code "used to do." If an approach seems counterintuitive, explain why it is
   correct now — not why it changed.
4. Prefer fixing root causes over adding surface-level workarounds or assertions.
5. When fixing a bug, start by adding one or more failing tests that reproduce it, then implement the fix. Iterate
   until all tests pass, including but not limited to the new tests. Use the test framework already in use in that
   package — see "Packages at a glance" below.
6. When adding runtime guards for states that should never happen, log actionable context (function name, relevant
   IDs, key flags) rather than failing silently. Use `console.warn` for recoverable states and `console.error` for
   invalid required data.
7. Preserve failure semantics when refactoring. An implicit crash (null dereference, `!` assertion) should become
   an explicit `throw` with a useful message — not silent failure. Code that previously wouldn't crash still
   shouldn't, but consider whether a warning is warranted. Replacing a potential null dereference with
   `if (!foo) return` could make a bug harder to find; `if (!foo) throw new Error(...)` surfaces it.
8. Do not add error handling, fallbacks, or validation for scenarios that cannot happen. Trust internal code and
   framework guarantees. Only validate at system boundaries (user input, external APIs).

## What this repository is

`scratch-editor` is an npm workspaces monorepo containing the packages that make up the Scratch editor. It was
assembled by migrating previously separate repositories into a single repo.

All packages are published to npm under the `@scratch/` scope. They are consumed both internally (e.g.,
`scratch-www` loads `scratch-gui`) and by third parties.

## Build and lint

Run workspace-wide commands from the repo root:

```sh
npm run build    # Build all packages (production)
npm test         # Test all packages
npm run clean    # Clean all packages
```

Run per-package commands from the package directory, or from the root with `--workspace`:

```sh
cd packages/scratch-vm && npm test
# or equivalently:
npm test --workspace=packages/scratch-vm
```

Each package defines its own `test` and `build` scripts; see "Packages at a glance" for specifics.

**Commit messages are enforced.** Husky + commitlint validate every commit against the
[Conventional Commits](https://www.conventionalcommits.org/) format. A commit that doesn't conform will be
rejected by the pre-commit hook.

## Repository layout

```text
packages/
├── scratch-blocks/         Blockly-based visual block editor
├── scratch-gui/            React-based editor UI
├── scratch-vm/             Virtual machine that runs Scratch projects
├── scratch-render/         WebGL renderer for the stage
├── scratch-svg-renderer/   SVG asset processor
├── task-herder/            Async task scheduler with rate limiting
└── scratch-media-lib-scripts/  Build scripts for media library assets
scripts/                    Monorepo-level utility scripts
```

## Packages at a glance

| Package | Language | Bundler | Tests |
| - | - | - | - |
| `scratch-blocks` | TypeScript | webpack | Vitest (unit + Playwright browser) |
| `scratch-gui` | JavaScript / JSX (some TypeScript) | webpack | Jest |
| `scratch-vm` | JavaScript | webpack | Tap |
| `scratch-render` | JavaScript | webpack | Tap |
| `scratch-svg-renderer` | JavaScript | webpack | Tap |
| `task-herder` | TypeScript | Vite | Vitest |
| `scratch-media-lib-scripts` | JavaScript | — | Jest |

`task-herder` represents the target stack for new packages (TypeScript + Vite + Vitest). The other packages
reflect the legacy stack and are being migrated incrementally.

## Technology conventions by package

**For existing packages**: follow the conventions already in use in that package — language, bundler, test
framework, and style. Do not introduce TypeScript into a JavaScript package, or Vitest into a Jest package,
unless that migration is the explicit goal of the task.

**For new packages**: follow the org defaults — TypeScript, Vite, Vitest, `eslint-config-scratch`.

All packages use ESLint 9 flat config (`eslint.config.mjs`) with `eslint-config-scratch`. If a package also uses
Prettier (currently `task-herder`), run `npm run format` in addition to lint.

Browser builds target [Baseline Widely Available](https://web.dev/baseline), via the browserslist query
`baseline widely available`. Runtime floors in `packages/scratch-gui/src/lib/supported-browser.js` should match
the core-browser mins of that query.

This fork's offline Android/Windows build uses `BROWSERSLIST_ENV=android` to preserve its previous
browser compilation targets across GUI, paint, storage, VM, render, and SVG renderer. The default
build continues to follow upstream Baseline. Do not remove the Android environment during updates.

### scratch-gui specifics

- React functional components with hooks for new code; class components exist in older code.
- Keep components presentational where possible; connect to Redux only in container files.
- Use `react-intl` / `FormattedMessage` for all user-visible strings. Do not hardcode English in JSX.
- After adding or changing messages, run `npm run i18n:src` to update the translation source file.
- Integration tests (`test/integration/`) require a browser environment via Jest + jsdom; they are slow and
  should not be run unnecessarily. Smoke tests (`test/smoke/`) require a live server.

### scratch-vm specifics

- Extension entry points live in `src/extensions/`. Each extension exports a class with `getInfo()` and block
  implementation methods.
- i18n strings in extensions are extracted with `format-message`. Run `npm run i18n:src` after changing them.

## npm workflow

Use `npm ci` from the repo root to install all workspace dependencies from `package-lock.json`.

When adding or updating a dependency in a specific package:

```sh
npm install some-package@version --workspace=packages/scratch-vm
```

This updates both `package.json` in the target package and the root `package-lock.json`.

Keep each section of a package's `package.json` (`dependencies`, `devDependencies`, `scripts`) in alphabetical
order. The same applies to the root `package.json`.

**Do not publish packages manually.** Every package has a `prepublishOnly` script that will error if you try.
Publishing is handled exclusively by the CI release pipeline.

## Before submitting changes

Review all changes and confirm:

- **Scope**: Changes are confined to the user request; nothing extra was added or modified.
- **Correctness**: Logic is sound and edge cases were considered.
- **Comments**: Comments are necessary, short, and clear; self-explanatory code has none.
- **Simplicity**: Implementation is as simple as possible; no speculative abstractions remain.
- **Documentation**: Update `AGENTS.md` and any other documentation files whose content is affected by the change
  (commands, repo structure, conventions, etc.). The "Packages at a glance" table is particularly prone to going
  stale when a package migrates its tooling.
- **Commit format**: Commit message follows Conventional Commits — the husky hook will reject it otherwise.
- **Build passes**: `npm run build` (or `npm run build` in the affected package) completes successfully.
- **Tests pass**: `npm test` (or `npm test` in the affected package) completes with no failures.
- **No lint errors**: `npm run test:lint` (or `npm run lint`) passes in the affected package.

High-quality playback uses the pinned local dependency in `vendor/quality-packager`.
Read its README before editing that dependency; update both its source and generated
runtime/hash manifest. Never replace the editor VM or retain builder/player frames
after their lifecycle ends. Native Android playback must remain bridge-free.

Saved HTML projects belong to the Android client's private library, independently
of disposable playback files. Closing a player must never remove a saved project.
The top-bar and fullscreen Scratch logos are inert images; do not restore their
Home glyph, links or click handlers during upstream merges.

The File menu also exposes the manual HTML packager using the same local
`quality-packager/` runtime, export bridge and isolated player as quality playback.
Keep manual presets/Advanced options and their minimum five-second build indicator;
automatic quality playback must not inherit that artificial delay. Windows exports
use the main-frame-only preload/IPC path; Android HTML Save uses its private library.

## Auto Builder integration

The sibling `../auto-builder/README.md` describes the local Windows build tool.
When changing Android/Windows build commands, outputs, prerequisites or asset
contracts, update Auto Builder and its safety checks and documentation as well.
The Android host owns shared-media deduplication; do not deduplicate its raw inputs.


## Downloaded sprites

See [docs/DOWNLOADED_SPRITES.md](docs/DOWNLOADED_SPRITES.md) for the persistent Android folder, read-only host API, Windows executable-adjacent folder, sample sprite and build contracts. Preserve this library during asset replacement and upstream updates.

Downloaded backdrops and sounds share the persistent downloaded library contract; see docs/DOWNLOADED_SPRITES.md. Preserve all three host folders when replacing editor assets.

## Local Scratch Blocks workspace

`packages/scratch-blocks` provides `@scratch/scratch-blocks` (Blockly 13.5.1).
Build it before GUI or VM consumers. The GUI `build:android` command does this
itself with `npm --prefix ../scratch-blocks run build`; root workspace build order
also places Blocks first. Android builds include only Arabic/Persian translation
modules plus built-in English, while the standard package retains all locales.
GUI Babel must transpile the compiled Blocks bundle for the Android browser targets.
Run `npm run test:unit --workspace=packages/scratch-blocks` and
`npm run test:browser --workspace=packages/scratch-blocks`. An installed Chromium
can be selected using `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`.


## Paper.js SVG import boundary

Read docs/UPSTREAM_UPDATE_2026-12-30.md for the selected develop update at a7672fa998.
Keep sanitizePaperJSON between the sandbox response and activeLayer.importJSON.
Only scalar metadata from data-paper-data may reach Paper.js's deserializer.
Preserve the SVG sanitization before sandbox import and run scratch-paint's
sanitize-paper-json and sanitize-svg-import tests when changing this boundary.

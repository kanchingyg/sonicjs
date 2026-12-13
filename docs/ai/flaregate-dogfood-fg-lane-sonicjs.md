# Flaregate dogfood — `fg-lane-sonicjs`

Pin: `e7fc5df` (`kanchingyg/flaregate`)  
Target: `kanchingyg/sonicjs` (Workers / Hono / D1 monorepo)  
Date: 2026-12-13

## suitable

**yes**

- Sample Worker: `my-sonicjs-app/wrangler.toml` (`main = src/index.ts`, D1 + R2 + KV)
- Stack: Hono + Cloudflare Workers + D1 (also `packages/stats`, `www` Workers/assets)
- Not a pure library — clear edge/worker surface for the gate

## init outcome

**ok (with workaround)**

1. `bunx github:kanchingyg/flaregate#e7fc5df init --ref e7fc5df` → **404** on private tarball API (even with `GITHUB_TOKEN` / `gh auth token`).
2. Workaround: clone flaregate @ `e7fc5df`, `bun install`, run `node dist/cli.js init --ref e7fc5df`.
3. Init used **npm** (repo has `package-lock.json`, no root `bun.lock`) — installed `@biomejs/biome@2.6.10`.
4. Wrote: `biome.json`, scripts `flaregate` / `check` / `ship` / `verify` / `typecheck`, Claude hook merge, AGENTS.md snippet, `.gitignore` cache entries.
5. **No** old GHA flaregate workflow to migrate.
6. Kept existing `lint` script; added parallel `typecheck: tsc --noEmit` (repo’s real gate is `type-check` → `@sonicjs-cms/core` only).

Committed as `chore: init flaregate (e7fc5df) for dogfood`.

## check fail-then-pass

**yes** (via local CLI — generated `bun run flaregate` still 404s)

Baseline: `flaregate mark-green` → last-green `76d0f2f`.

| Step | Result |
|------|--------|
| Clean tree `plan` | `infected`, `affected: []` |
| Clean tree `check` | ✓ exit 0 · all steps skipped (~0.7s) |
| Intentional break in `packages/sdk/src/time.ts` (`string` → `number`) | `check` ✗ exit 1 · compact leads with `TS2322` on that file |
| Same for `packages/core/.../sanitize.ts` / `packages/stats/.../admin-menu.ts` | ✗ exit 1 (intentional error present under `-v`) |
| Revert | `check` ✓ exit 0 again |

**Caveat:** any edit whose cone touches `my-sonicjs-app` (or whose workspace set includes it) runs full workspace `tsc` and surfaces **large pre-existing** app type errors. Compact output often buries the intentional line under `my-sonicjs-app` noise / `+N lines`. Empty-diff green is cheap (skip); non-empty infected check is noisy on this monorepo.

## ship outcome

**failed (expected for this tree; not blocked on invented secrets)**

`flaregate ship` exit 1 in ~28s:

- **lint ✗** — biome / baseline on full tree
- **tsc ✗** — full monorepo / workspace typecheck (same pre-existing app errors)
- **security ✗** — D1 `prepare()` string-build findings + module-scope mutable caches; also flags secrets-in-`vars` patterns
- **dry-run !** — ran for `my-sonicjs-app`, `packages/stats`, create-app starter; warned; skipped `www` (assets not built). No Workers secrets invented.

`verify` not run (no push-triggered Workers Builds dogfood required for this report).

## flaregate friction / bugs

1. **Private pin + bunx:** `bunx -y github:kanchingyg/flaregate#e7fc5df` always 404s; curl/`gh` with the same token can fetch the tarball. `git+https://…@github.com/…` works. Generated scripts are dead until flaregate is public or bun learns private github auth for `github:` / documents a working path.
2. **Monorepo workspace blast:** infected file in `packages/stats` still marks `my-sonicjs-app` + `packages/sdk` affected (cone includes unrelated `self-host.ts`, sdk codegen, e2e `.mjs`). Workspace-level `tsc` then fails for unrelated reasons.
3. **Compact noise:** intentional `TS2322` can be truncated behind pre-existing errors; `-v` required to confirm.
4. **Init `typecheck` vs repo:** adds root `tsc --noEmit` while product uses workspace `type-check`; agents following AGENTS “never raw tsc” still hit root script mismatch via ship’s internal tsc.
5. **npm lock monorepo:** init prefers npm when `package-lock.json` exists (fine); dogfood rule “bun only for the gate” still conflicts with dead `bunx github:` pin.
6. Help text still says “pinned npx” in places while scripts correctly use bunx.

## verdict

**PARTIAL**

Suitable app, init succeeds (local CLI), real fail→pass `check` demonstrated after `mark-green`, but productized `bun run check/ship` is unusable until the private `github:` pin works, and `ship` cannot go green without large pre-existing lint/tsc/security cleanup outside dogfood scope.

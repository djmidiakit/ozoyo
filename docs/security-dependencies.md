# Dependency remediation — 2026-10-23

## Scope and inventory

A filesystem walk was performed **before remediation**, pruning dependency,
VCS, cache and build directories before descending into them. It did not rely
on Git, so ignored and untracked manifests were included.

All discovered manifests use pnpm (the application shares the root workspace
and lockfile; the Vercel export has an independent lockfile):

- `package.json`
- `artifacts/api-server/package.json`
- `artifacts/mockup-sandbox/package.json`
- `artifacts/ozoyo-site/package.json`
- `lib/api-client-react/package.json`
- `lib/api-spec/package.json`
- `lib/api-zod/package.json`
- `lib/db/package.json`
- `scripts/package.json`
- `generated-artifacts/ozoyo-vercel/package.json`
- `.local/share/pnpm/.tools/pnpm/10.28.0_tmp_558/package.json`
- `.local/skills/ai-integrations-anthropic/templates/lib/integrations-anthropic-ai/package.json`
- `.local/skills/ai-integrations-gemini/templates/lib/integrations-gemini-ai/package.json`
- `.local/skills/ai-integrations-openai/templates/lib/integrations-openai-ai-react/package.json`
- `.local/skills/ai-integrations-openai/templates/lib/integrations-openai-ai-server/package.json`
- `.local/skills/ai-integrations-openrouter/templates/lib/integrations-openrouter-ai/package.json`
- `.local/skills/object-storage/templates/lib/object-storage-web/package.json`
- `.local/skills/replit-auth/templates/lib/replit-auth-web/package.json`

`pnpm audit --fix` was run from **each** manifest directory. pnpm wrote shared
workspace overrides; those were consolidated into compatible major-version
ranges rather than leaving overlapping, unbounded auto-generated ranges.
The Vercel export was then audited and installed separately with
`pnpm --ignore-workspace`, updating its own manifest and lockfile.
The temporary tool manifest was updated to pnpm 10.34.7 and given its own
lockfile, then audited independently. Its legacy directory name is not a
dependency version pin.

The `.local/` tooling/templates and `generated-artifacts/` export are ignored
by the existing Git/deployment configuration. The maintained export generator
is tracked at `scripts/src/export-ozoyo.mjs`; after a fresh checkout and
`pnpm install --frozen-lockfile`, run
`pnpm --filter @workspace/scripts run export:ozoyo`.
It regenerates a standalone manifest and lockfile, audits and builds the
export, then replaces `generated-artifacts/ozoyo-vercel.zip` only after success.
The package-manager pin comes from the patched root manifest, dependency
versions come from the installed workspace, and the independent selector-parser
override is emitted by the generator rather than patched only in generated files.
It can also accept a new output directory under `generated-artifacts/` for
clean regeneration checks. Previously downloaded ZIPs and published sites
are not changed. No production deployment or database change was performed.

## Resolved packages

| Reported package/version | Replacement |
| --- | --- |
| fast-uri 3.1.4 | 3.1.9 |
| proxy-addr 2.0.7 | 2.0.8 |
| markdown-it 14.3.0 | 14.3.3 |
| qs 6.15.3 | 6.16.1 |
| source-map-js 1.2.1 | 1.2.2 |
| esbuild 0.27.3 | 0.28.2 |
| brace-expansion 5.0.8 | 5.0.12 |
| js-yaml 4.3.0 | 4.3.2 |
| postcss-selector-parser 6.0.10 | 7.1.7 |
| nanoid 3.3.16 | 3.3.20 |
| fast-copy 4.0.4 | 4.2.0 |
| body-parser 2.3.0 | 2.4.0 |
| pnpm 10.28.0 | 10.34.7 |
| vite 7.3.6 | 7.3.7 |
| zod 3.25.76 | 4.6.7 |

These 15 package/version replacements cover all 55 advisories in the current
request. API esbuild is updated both in its direct manifest and in the
workspace-wide override. The existing fixed versions in the workspace were
retained; the independent Vercel export also required its own Vite and
postcss-selector-parser updates.

Zod's advisory, <https://github.com/advisories/GHSA-mrhx-c7xc-m3w5>,
now requires 4.6.6 or later. The shared catalog and transitive override use
4.6.7; both frontend form resolver packages were upgraded to the compatible
5.9.2 release. The API schema and all TypeScript consumers build successfully.

The body-parser patch was confirmed through
<https://api.github.com/advisories/GHSA-27r3-jxmh-p828>: the affected 2.x
range ends at 2.4.0. Express was updated to 5.3.0 and a compatible body-parser
override ensures the patch is selected even with an existing lockfile.

The root declares pnpm 10.34.7 as both the package manager and a local
development dependency. Automatic pnpm version management is disabled in
`.npmrc`: in this environment the old pnpm launcher recursively tried to
install itself when switching versions. The declared dependency supplies the
patched local CLI without that recursion. The minimum-release-age safeguard
is unchanged; 10.34.7 is the stable 10.x release that meets it.

## Earlier withdrawn advisory

The earlier braces advisory
<https://github.com/advisories/GHSA-vfj7-8cjw-p6xm> was withdrawn by its
publisher on 2026-10-23 as "not a practically exploitable vulnerability".
It is not one of the 55 findings in this request. The existing braces 3.0.3
dependency was not replaced or audit-ignored.

## Verification

- `pnpm audit --json` from all 18 discovered manifest directories: zero known
  vulnerabilities. Workspace members and unused skill templates resolve the
  shared root lockfile; the export and temporary tool are audited independently.
- `node --test scripts/security-dependencies.test.mjs`: scans all current
  manifests and lockfiles, including ignored exports, for the active reported
  15 reported package/version pairs, covering all 55 current findings.
- `PORT=21000 BASE_PATH=/ pnpm run build`: type checks and production builds
  passed for the site, preview sandbox and API.
- Independent Vercel export: `tsc --noEmit && vite build` passed.
- The tracked export generator was also run into an empty output directory:
  standalone installation, audit, production build and ZIP creation passed.
  The supported `ozoyo-vercel.zip` was regenerated with the patched versions.
- All three managed development services restarted successfully.
- `GET /api/healthz`: HTTP 200, `{"status":"ok"}`.
- Public homepage screenshot: site rendered successfully.

The build retains a non-fatal tooltip source-map warning; it does not prevent
production output. Browser capture reported no application errors.

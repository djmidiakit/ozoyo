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
The package-manager version switch also generated an additional tool manifest
under `.local/share/pnpm/.tools/pnpm/10.34.5_tmp_934/`; the final filesystem
check includes it.

The `.local/` tooling/templates and `generated-artifacts/` export are ignored
by the existing Git/deployment configuration. Export corrections were applied
to the local copy; they do not update previously downloaded ZIPs or published
sites. No production deployment or database change was performed.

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

Vite was also moved to 7.3.7 after the current audit identified an additional
development-server advisory. API esbuild is updated both in its direct
manifest and in the workspace-wide override.

## Withdrawn advisory: braces

Source: <https://github.com/advisories/GHSA-vfj7-8cjw-p6xm>
(also verified through the GitHub advisory API).

The publisher withdrew this advisory at **2026-10-23T12:53:02Z**:

> This advisory has been withdrawn because it's not a practically exploitable vulnerability.

There is no patched release; the latest published version remains 3.0.3.
It remains installed, so it would be inaccurate to claim every originally
listed version was removed. This resolves **22 active findings by updates**
and **one withdrawn finding by documented assessment**, not 23 package patches.
No advisory was silenced through an audit-ignore configuration.

The directly used `fast-glob` in the preview plugin receives a fixed
repository-local pattern, not request-supplied patterns. Other copies belong
to build/development tooling; the API does not expose brace-pattern parsing.
Replacing the glob ecosystem or downgrading braces solely to hide this withdrawn
finding would add compatibility risk without addressing a current advisory.

## Verification

- `pnpm audit`: zero known vulnerabilities after installation.
- Independent Vercel export audit: zero known vulnerabilities.
- `node --test scripts/security-dependencies.test.mjs`: scans all current
  manifests and lockfiles, including ignored exports, for the active reported
  package/version pairs. `braces` is the explicit exception above.
- `PORT=21000 BASE_PATH=/ pnpm run build`: type checks and production builds
  passed for the site, preview sandbox and API.
- Independent Vercel export: `tsc --noEmit && vite build` passed.
- All three managed development services restarted successfully.
- `GET /api/healthz`: HTTP 200, `{"status":"ok"}`.
- Public homepage screenshot: site rendered successfully.

The build retains a non-fatal tooltip source-map warning; it does not prevent
production output. Browser capture reported no application errors.

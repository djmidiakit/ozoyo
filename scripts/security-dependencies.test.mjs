import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = fileURLToPath(new URL("../", import.meta.url));
const pruned = new Set([
  "node_modules", ".git", "vendor", ".venv", "venv", "target",
  "dist", "build", ".next", ".cache", ".pnpm-store",
]);
const dependencyFiles = new Set([
  "package.json", "package-lock.json", "npm-shrinkwrap.json",
  "pnpm-lock.yaml", "pnpm-workspace.yaml", "yarn.lock", "bun.lock",
]);

// Walk the filesystem, not Git: ignored exports and untracked packages matter.
function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory() && !pruned.has(entry.name)) yield* walk(file);
    else if (entry.isFile() && dependencyFiles.has(entry.name)) yield file;
  }
}

const versions = {
  "body-parser": "2.3.0",
  pnpm: "10.28.0",
  vite: "7.3.6",
  zod: "3.25.76",
  "fast-uri": "3.1.4",
  "proxy-addr": "2.0.7",
  "markdown-it": "14.3.0",
  qs: "6.15.3",
  "source-map-js": "1.2.1",
  esbuild: "0.27.3",
  "brace-expansion": "5.0.8",
  "js-yaml": "4.3.0",
  "postcss-selector-parser": "6.0.10",
  nanoid: "3.3.16",
  "fast-copy": "4.0.4",
};
const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

test("active reported vulnerable versions are absent from every manifest and lockfile", () => {
  const files = [...walk(root)];
  assert.ok(files.includes(path.join(root, "pnpm-lock.yaml")));
  const failures = [];
  for (const file of files) {
    const content = readFileSync(file, "utf8");
    for (const [name, version] of Object.entries(versions)) {
      const pattern = new RegExp(
        `(?:${escape(name)}[@/:]|"${escape(name)}"\\s*:\\s*")[^\\n]*?${escape(version)}(?![\\d.])`,
      );
      if (pattern.test(content)) failures.push(`${path.relative(root, file)}: ${name}@${version}`);
    }
  }
  assert.deepEqual(failures, []);
});

// braces@3.0.3 is intentionally NOT replaced with an invented patched version.
// GHSA-vfj7-8cjw-p6xm was withdrawn by its publisher on 2026-10-23:
// "not a practically exploitable vulnerability". See docs/security-dependencies.md.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = fileURLToPath(new URL("../../", import.meta.url));
const original = path.join(root, "artifacts/ozoyo-site");
const target = path.resolve(root, process.argv[2] ?? "generated-artifacts/ozoyo-vercel");
if (!target.startsWith(path.join(root, "generated-artifacts") + path.sep)) {
  throw new Error("Export output must be inside generated-artifacts/");
}
fs.mkdirSync(target, { recursive: true });
const write = (name, text) => {
  const dest = path.join(target, name);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, text);
};
const visited = new Set();
const external = new Set();
function copySource(relative) {
  if (visited.has(relative)) return;
  visited.add(relative);
  const text = fs.readFileSync(path.join(original, relative), "utf8");
  write(relative, text.replace(/^\s*\/\/[^\n]*@replit[^\n]*\n/gm, ""));
  if (relative.endsWith(".css")) return;
  for (const match of text.matchAll(/(?:from\s*|import\s*)['"]([^'"]+)['"]/g)) {
    const spec = match[1];
    if (!spec.startsWith(".") && !spec.startsWith("@/")) {
      external.add(spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]);
      continue;
    }
    const base = spec.startsWith("@/")
      ? path.join("src", spec.slice(2))
      : path.join(path.dirname(relative), spec);
    const resolved = [base, base + ".tsx", base + ".ts", base + ".css", path.join(base, "index.tsx")]
      .find(candidate => fs.existsSync(path.join(original, candidate)) && fs.statSync(path.join(original, candidate)).isFile());
    if (!resolved) throw new Error(`Unresolved local import: ${relative}: ${spec}`);
    copySource(resolved);
  }
}
copySource("src/main.tsx");
const version = name => {
  for (const base of [original, root]) {
    const file = path.join(base, "node_modules", name, "package.json");
    if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, "utf8")).version;
  }
  throw new Error(`Package not installed: ${name}; run pnpm install --frozen-lockfile first`);
};
const workspace = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const overrides = { "postcss-selector-parser@<7.1.6": "^7.1.7" };
write("package.json", JSON.stringify({
  name: "ozoyo-site",
  version: "1.0.0",
  private: true,
  type: "module",
  packageManager: workspace.packageManager,
  engines: { node: ">=22.12.0" },
  scripts: {
    dev: "vite --host 0.0.0.0",
    typecheck: "tsc --noEmit",
    build: "tsc --noEmit && vite build",
    preview: "vite preview --host 0.0.0.0",
  },
  dependencies: Object.fromEntries([...external].sort().map(name => [name, version(name)])),
  devDependencies: Object.fromEntries([
    "@tailwindcss/typography", "@tailwindcss/vite", "@types/node",
    "@types/react", "@types/react-dom", "@vitejs/plugin-react",
    "tailwindcss", "tw-animate-css", "typescript", "vite",
  ].map(name => [name, version(name)])),
  pnpm: { overrides, onlyBuiltDependencies: ["esbuild"] },
}, null, 2) + "\n");
// An explicit standalone workspace prevents falling back to the parent workspace.
write("pnpm-workspace.yaml", "packages: []\noverrides:\n  'postcss-selector-parser@<7.1.6': '^7.1.7'\nonlyBuiltDependencies:\n  - esbuild\n");
write(".npmrc", "auto-install-peers=true\nmanage-package-manager-versions=false\n");
write("tsconfig.json", JSON.stringify({
  compilerOptions: {
    target: "ES2022", lib: ["ES2022", "DOM", "DOM.Iterable"],
    module: "ESNext", moduleResolution: "Bundler", jsx: "react-jsx",
    noEmit: true, isolatedModules: true, skipLibCheck: true,
    esModuleInterop: true, allowSyntheticDefaultImports: true,
    resolveJsonModule: true, strictNullChecks: true, noImplicitAny: true,
    types: ["vite/client", "node"], paths: { "@/*": ["./src/*"] },
  },
  include: ["src", "vite.config.ts"],
}, null, 2) + "\n");
write("vite.config.ts", `import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
const projectDir = path.dirname(fileURLToPath(import.meta.url));
const domain = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL
  || process.env.VERCEL_URL || 'http://localhost:5173';
const siteUrl = new URL(/^https?:\\/\\//.test(domain) ? domain : 'https://' + domain).origin;
export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss(), {
    name: 'social-sharing-origin',
    transformIndexHtml: { order: 'pre', handler: html => html.replaceAll('__SITE_URL__', siteUrl) },
  }],
  resolve: { alias: { '@': path.resolve(projectDir, 'src') }, dedupe: ['react', 'react-dom'] },
  build: { outDir: 'dist', emptyOutDir: true },
  server: { host: '0.0.0.0' },
});
`);
write("vercel.json", JSON.stringify({
  $schema: "https://openapi.vercel.sh/vercel.json", framework: "vite",
  installCommand: "pnpm install --frozen-lockfile", buildCommand: "pnpm run build",
  outputDirectory: "dist", rewrites: [{ source: "/(.*)", destination: "/index.html" }],
}, null, 2) + "\n");
write(".gitignore", "node_modules/\ndist/\n.vercel/\n.env\n.env.*\n!.env.example\n*.tsbuildinfo\n");
write("LEIA-ME-PRIMEIRO.md", `# OZOYO — exportação independente para Vercel

Requer Node.js >=22.12 e ${workspace.packageManager}.
Execute \`pnpm install --frozen-lockfile\` e \`pnpm run build\`.
Na Vercel, importe esta pasta com as configurações de vercel.json.
SITE_URL é opcional para definir um domínio próprio.
As mídias e downloads estão incluídos: o site não depende da hospedagem Replit.
Não envie node_modules nem dist; o build é produzido na Vercel.
`);
const html = fs.readFileSync(path.join(original, "index.html"), "utf8")
  .replaceAll("https://ozoyo-midiakit.replit.app", "__SITE_URL__");
write("index.html", html);
const texts = [...visited].map(name => fs.readFileSync(path.join(original, name), "utf8")).join("\n") + html;
const assets = new Set(["robots.txt", "favicon.svg", "images/ozoyo-share.jpg"]);
for (const match of texts.matchAll(/['"]\/((?:images|videos)\/[^'"]+)['"]/g)) assets.add(match[1]);
for (const relative of assets) {
  const source = path.join(original, "public", relative);
  if (!fs.existsSync(source)) throw new Error(`Missing asset: ${relative}`);
  const dest = path.join(target, "public", relative);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(source, dest);
}
const pnpm = (...args) => execFileSync(process.execPath, [
  path.join(root, "node_modules/pnpm/bin/pnpm.cjs"), "--ignore-workspace", ...args,
], { cwd: target, stdio: "inherit" });
pnpm("install", "--no-frozen-lockfile");
pnpm("audit");
pnpm("run", "build");
// Build a new archive, then replace the old distributable only after success.
const archive = target + ".zip";
const temporaryArchive = archive + ".new.zip";
fs.rmSync(temporaryArchive, { force: true });
execFileSync("zip", ["-qr", temporaryArchive, ".", "-x", "node_modules/*", "dist/*", ".git/*"], {
  cwd: target, stdio: "inherit",
});
fs.renameSync(temporaryArchive, archive);
console.log(`Verified standalone export: ${target}\nZIP: ${archive}`);

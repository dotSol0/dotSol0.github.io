// Builds the public site as plain files in out/, without the editor.
// Set BASE_PATH=/repo-name when it will live under a sub-path.
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "out");
const fail = (message) => {
  console.error(`\nExport failed: ${message}`);
  rmSync(out, { recursive: true, force: true });
  process.exit(1);
};

rmSync(out, { recursive: true, force: true });
const build = spawnSync(process.execPath, [path.join(root, "node_modules/next/dist/bin/next"), "build"], {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, STATIC_EXPORT: "1" },
});
if (build.status !== 0) fail("the build didn't finish.");

// A guard in case a route is ever added without the .local suffix.
for (const name of ["admin", "admin.html", "api"]) {
  if (existsSync(path.join(out, name))) fail(`${name} ended up in the public site.`);
}

// Copy only the uploaded photos that the published pages use.
const used = new Set();
for (const file of readdirSync(out, { recursive: true })) {
  if (!file.endsWith(".html")) continue;
  const html = readFileSync(path.join(out, file), "utf8");
  for (const [, name] of html.matchAll(/\/uploads\/([a-z0-9]+-[a-f0-9]{12}\.[a-z]+)/g)) used.add(name);
}
for (const name of used) {
  const from = path.join(root, "data/uploads", name);
  if (!existsSync(from)) fail(`the photo data/uploads/${name} is missing. Was it committed?`);
  mkdirSync(path.join(out, "uploads"), { recursive: true });
  copyFileSync(from, path.join(out, "uploads", name));
}
console.log(`\nPublic site written to out/ (${used.size} uploaded photos, no editor).`);

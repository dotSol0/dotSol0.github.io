// Sets the editor password: saves a salted hash of it (never the password
// itself) to .env.local. Run with `npm run set-password`.
import { randomBytes, scryptSync } from "node:crypto";
import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { fileURLToPath } from "node:url";

const MIN_LENGTH = 12;
const envFile = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".env.local");

if (!process.stdin.isTTY) {
  console.error("Run this in a terminal: npm run set-password");
  process.exit(1);
}

function ask(question) {
  return new Promise((resolve) => {
    process.stdout.write(question);
    const silent = new Writable({ write: (_chunk, _enc, done) => done() });
    const rl = createInterface({ input: process.stdin, output: silent, terminal: true });
    rl.on("SIGINT", () => {
      process.stdout.write("\nCancelled.\n");
      process.exit(1);
    });
    rl.question("", (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
  });
}

const password = await ask(`New editor password (at least ${MIN_LENGTH} characters, hidden as you type): `);
if (password.length < MIN_LENGTH) {
  console.error("Too short. Nothing was changed.");
  process.exit(1);
}
if ((await ask("Type it again: ")) !== password) {
  console.error("Those didn't match. Nothing was changed.");
  process.exit(1);
}

const salt = randomBytes(16);
const line = `ADMIN_PASSWORD_HASH=${salt.toString("hex")}:${scryptSync(password, salt, 64).toString("hex")}`;
const kept = (existsSync(envFile) ? readFileSync(envFile, "utf8") : "")
  .split(/\r?\n/)
  .filter((l) => l && !l.startsWith("ADMIN_PASSWORD_HASH="));
writeFileSync(envFile, [...kept, line, ""].join("\n"), { mode: 0o600 });
chmodSync(envFile, 0o600);
console.log("Password saved to .env.local. Sign in at /admin.");

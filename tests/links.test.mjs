import assert from "node:assert/strict";
import { readFile, readdir, access } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";

const pubRoot = new URL("../public/", import.meta.url).pathname;

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.name.endsWith(".html")) yield p;
  }
}

test("all internal links and assets resolve", async () => {
  const missing = [];
  for await (const file of walk(pubRoot)) {
    const h = await readFile(file, "utf8");
    const refs = [...h.matchAll(/(?:href|src)="(\/[^"#]*)"/g)].map((m) => m[1]);
    for (const ref of refs) {
      const target = ref.endsWith("/") ? ref + "index.html" : ref;
      try {
        await access(join(pubRoot, target));
      } catch {
        missing.push(`${file.replace(pubRoot, "")} -> ${ref}`);
      }
    }
  }
  assert.deepEqual(missing, []);
});

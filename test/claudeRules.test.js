// The rules for whoever works on this next (CLAUDE.md, .claude/rules): that all of them can be read. A session sees only the first 40,000 characters or so of a file, and says nothing about the rest.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const root = new URL("../", import.meta.url), read = (name) => readFileSync(new URL(name, root), "utf8");
const main = read("CLAUDE.md"), files = readdirSync(new URL(".claude/rules/", root));
/** Whether there's a file like that. A `*` stands for any part of a name. */
function isThere(path) {
  const cut = path.lastIndexOf("/") + 1, name = new RegExp(`^${path.slice(cut).replace(/[.+?()[\]{}]/g, "\\$&").replaceAll("*", ".*")}$`);
  return readdirSync(new URL(path.slice(0, cut) || ".", root)).some((one) => name.test(one));
}

test("every file of rules is short enough to be read to its end", () => {
  assert.ok(main.length < 20000, `CLAUDE.md has ${main.length} characters. Move what's about one part of the game to .claude/rules.`);
  for (const file of files) assert.ok(read(`.claude/rules/${file}`).length < 38000, file);
});

test("each one loads with files that are there, and CLAUDE.md names it", () => {
  assert.ok(files.length);
  for (const file of files) {
    const [, head = ""] = read(`.claude/rules/${file}`).match(/^---\npaths:\n([\s\S]*?)---\n/) ?? [], paths = [...head.matchAll(/^ {2}- "(.+)"$/gm)].map(([, path]) => path);
    assert.ok(paths.length, `${file} has no paths`);
    for (const path of paths) assert.ok(isThere(path), `${file}: nothing matches ${path}`);
    assert.ok(main.includes(`| \`${file}\` |`), `${file} isn't in the table in CLAUDE.md`);
  }
  for (const [, file] of main.matchAll(/^\| `(.+?\.md)` \|/gm)) assert.ok(files.includes(file), `there's no ${file}`);
});

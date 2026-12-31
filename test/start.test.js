import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { freshen, importsIn } from "../src/start.js";

const src = new URL("../src/", import.meta.url), read = async (url) => readFileSync(new URL(url), "utf8");

test("it finds what a file takes from others, however that's written", () => {
  const code = 'import { a, b as c } from "./one.js";\nimport "./two.js";\nexport { d } from "./three.js";\nimport {\n  e,\n} from "./four.js";\nimport * as f from "./one.js";\nconst say = "import";\nexport const g = (from) => from + "./no.js";\n';
  assert.deepEqual(importsIn(code, "https://a.test/src/main.js"), ["one", "two", "three", "four", "one"].map((name) => `https://a.test/src/${name}.js`));
});

test("it asks about every file there is, once each", async () => {
  const asked = [];
  await freshen(new URL("main.js", src).href, (url) => (asked.push(url), read(url)));
  assert.equal(new Set(asked).size, asked.length);
  // start.js is what asks, and it's never taken by another file.
  assert.deepEqual(asked.map((url) => url.split("/").pop()).sort(), readdirSync(src).filter((file) => file.endsWith(".js") && file !== "start.js").sort());
});

test("every page starts with it", async () => {
  for (const page of ["index.html", "test.html", "ice.html"]) assert.match(await read(new URL(`../${page}`, import.meta.url)), /<script type="module" src="src\/start\.js"><\/script>/);
});

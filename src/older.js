// What phones from before 2022 don't have yet. It has to be the first import in main.js, so that it's there for everything after it.
// Without it those showed an empty page. What the code is written with (??= and the like) still needs an iPhone from iOS 14.5 on.
const add = (on, name, value) => name in on || Object.defineProperty(on, name, { value, writable: true, configurable: true });

add(Object, "hasOwn", (all, name) => Object.prototype.hasOwnProperty.call(all, name));
for (const kind of [Array, String]) add(kind.prototype, "at", function (i) { return this[i < 0 ? this.length + i : i]; });
add(Array.prototype, "findLast", function (is) { for (let i = this.length - 1; i >= 0; i--) if (is(this[i], i, this)) return this[i]; });
/** Only plain things are copied here, the same ones that are saved as JSON. */
add(globalThis, "structuredClone", (value) => (value === undefined ? value : JSON.parse(JSON.stringify(value))));

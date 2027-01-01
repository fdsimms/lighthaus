// An evening at the fire, in the clay pictures in fire/ (docs/village.md). What's said and what there is to choose is in eveningwords.js, and this is how it's shown: one picture at a time, a line under it, and
// boards to pick from. Only the test page has it so far. The bodies around the fire are stand-ins, until there are real ones.
import { calm } from "./settings.js";
import { VOICES } from "./eveningwords.js";

const at = (name) => new URL(`../fire/${name}.webp`, import.meta.url).href;
const PICTURES = ["behind", "hand", "lantern", "place", "sea", "tower", "dusk", "carpenter", "carpenter2", "cook", "cook2", "pirate", "pirate2", "sit-cook", "sit-carpenter", "sit-pirate", "row-cook", "row-carpenter", "row-pirate"];
/** Where each of them sits, and where the window looks: the middle of it, and how close. */
const SEATS = { carpenter: [-21, 156], cook: [48, 118], pirate: [241, 156] };
const CAMERAS = { all: [195, 280, 1], left: [98, 250, 1.75], right: [292, 250, 1.75], back: [197, 235, 1.7], fire: [195, 385, 2.1], log: [130, 290, 2] };
/** The size of a picture, in its own pixels. */
const WIDE = 390, HIGH = 560;

const HTML = `<div class="scene">
<div class="shot" data-shot="dusk"><img src="${at("dusk")}" alt=""></div>
<div class="shot" data-shot="wide"><div class="world"><img src="${at("place")}" alt="">${seat("cook")}<canvas class="flames" width="32" height="30"></canvas>${["carpenter", "pirate"].map(seat).join("")}<div class="glow over"></div><img class="behind" src="${at("behind")}" alt=""></div></div>
<div class="shot" data-shot="face"><img class="sky" src="${at("sea")}" alt=""><img class="close" alt=""><div class="glow under"></div></div>
<div class="shot" data-shot="sea"><img src="${at("sea")}" alt=""><i class="spot"></i><i class="spot two"></i></div>
<div class="shot" data-shot="lamp"><img src="${at("sea")}" alt=""><div class="glow lit"></div><img class="lantern" src="${at("lantern")}" alt=""><img class="hand" src="${at("hand")}" alt=""></div>
<div class="shot" data-shot="dock"><img src="${at("sea")}" alt=""><div class="rows"><img class="row" alt=""><div class="glow"></div></div></div>
<div class="shot" data-shot="tower"><img src="${at("tower")}" alt=""><div class="glow"></div></div>
</div><div class="words"><div class="who"></div><div class="line" role="status"></div></div><button class="next" aria-label="Go on"></button><div class="picks"></div><div class="black"></div>`;
function seat(who) {
  const [x, y] = SEATS[who];
  return `<img class="sits" data-who="${who}" src="${at(`sit-${who}`)}" alt="" style="left:${x}px;top:${y}px">`;
}

export function makeEvening(sheets) {
  let sheet = null, el = null, go = null, hot = [], beats = 0, since = 0, now = "", talking = null, rowing = null, heat = 0;
  const $ = (what) => el.querySelector(what), all = (what) => [...el.querySelectorAll(what)];
  // They're loaded before they're needed, or a face comes up in pieces.
  const load = () => Promise.all(PICTURES.map((name) => new Promise((done) => {
    const image = new Image();
    image.onload = image.onerror = done;
    image.src = at(name);
  })));
  /** Nothing goes on after it has been put away in the middle, for another night. */
  const wait = (seconds) => new Promise((done) => { const one = el; setTimeout(() => one === el && done(), seconds * 1000); });

  /** `here` is who sits at the fire. */
  const stage = (here) => {
    let you = 195;
    const s = {
      here: [...here],
      has: (...who) => who.every((one) => s.here.includes(one)),
      /** Shows one of the pictures: everybody at the fire (`where` the window looks), or somebody's face, or who rows. */
      shot(id, where = "all") {
        for (const one of all(".shot")) one.classList.toggle("on", one.dataset.shot === id);
        now = id;
        if (id === "wide") {
          const [x, y, k] = CAMERAS[where], left = Math.min(0, Math.max(WIDE - WIDE * k, WIDE / 2 - x * k)), up = Math.min(0, Math.max(HIGH - HIGH * k, HIGH / 2 - y * k));
          $(".world").style.transform = `translate(${left}px,${up}px) scale(${k})`;
          for (const one of all(".sits")) one.hidden = !s.has(one.dataset.who);
          $(".behind").hidden = where !== "all" || you === null;
          $(".behind").style.left = `${(you ?? 0) - 100}px`;
        }
        if (id === "face") $(".close").src = at(where);
        if (id === "dock") $(".row").src = at(`row-${where}`), rowing = null;
        if (id === "sea") $(".two").hidden = where !== "two", $(".spot").hidden = where === "none", $(".spot").classList.toggle("near", where === "near"), $(".spot").classList.toggle("calm", calm.matches);
      },
      sit: (x) => void (you = x),
      fire: (much) => void (heat = much),
      /** Somebody who isn't there says nothing. */
      say: (who, text) => (who && !s.has(who) ? undefined : line(who, text)),
      told: (text) => line(null, text),
      pick,
      wait,
      row: () => void (rowing = 0),
      async cut(change) {
        clear();
        $(".black").classList.add("on");
        await wait(calm.matches ? 0.1 : 0.75);
        change();
        $(".black").classList.remove("on");
        await wait(calm.matches ? 0 : 0.5);
      },
    };
    return s;
  };

  const clear = () => {
    $(".who").textContent = $(".line").textContent = "";
    $(".next").classList.remove("more");
  };
  /** One letter after the other, and a press shows all of it. Then another press goes on. */
  async function line(who, text) {
    $(".who").textContent = who ? VOICES[who].name : "";
    $(".who").style.color = who ? VOICES[who].color : "";
    $(".line").classList.toggle("told", !who);
    $(".next").classList.remove("more");
    $(".next").hidden = false;
    $(".next").focus({ preventScroll: true });
    talking = who;
    let whole = calm.matches;
    go = () => void (whole = true);
    for (let i = 1; i <= text.length && !whole; i++) {
      $(".line").textContent = text.slice(0, i);
      await wait(/[.?!,]/.test(text[i - 1]) && i < text.length ? 0.13 : 0.026);
    }
    $(".line").textContent = text;
    talking = null;
    $(".next").classList.add("more");
    await new Promise((done) => { go = done; });
    go = null;
    $(".next").classList.remove("more");
  }
  /** `options` are `[id, words]`. One by itself is what there is to do, and it's gold. */
  function pick(options, ask = "") {
    clear();
    $(".next").hidden = true;
    $(".line").classList.add("told");
    $(".line").textContent = ask;
    return new Promise((done) => {
      $(".picks").replaceChildren(...options.map(([id, words]) => {
        const button = Object.assign(document.createElement("button"), { className: `big${options.length > 1 ? " plain" : ""}`, textContent: words });
        button.dataset.id = id;
        button.onclick = () => {
          $(".picks").replaceChildren();
          clear();
          done(id);
        };
        return button;
      }));
      // A press that was meant for the last line doesn't pick anything.
      for (const button of $(".picks").children) button.disabled = true;
      setTimeout(() => {
        const buttons = el ? [...$(".picks").children] : [];
        for (const button of buttons) button.disabled = false;
        buttons[0]?.focus({ preventScroll: true });
      }, calm.matches ? 0 : 250);
    });
  }

  function flames() {
    const p = $(".flames").getContext("2d");
    p.clearRect(0, 0, 32, 30);
    for (let x = 3; x < 29; x++) {
      const u = (x - 16) / 13, most = 25 * (1 - u * u) * (0.72 + 0.28 * Math.sin(x * 0.9 + beats * 0.55));
      hot[x] = (hot[x] ?? 0) + (most * (0.6 + Math.random() * 0.5) - (hot[x] ?? 0)) * 0.45;
      for (let y = 0; y < Math.round(hot[x]); y++) {
        const part = y / Math.max(1, most);
        p.fillStyle = part < 0.28 ? "#fff3b0" : part < 0.52 ? "#ffd257" : part < 0.8 ? "#f79a3c" : "#e0604f";
        p.fillRect(x, 27 - y - Math.round(2 * (1 - u * u)), 1, 1);
      }
    }
  }
  /** Eight times a second, like a puppet: nothing moves between two pictures. */
  function beat() {
    beats++;
    flames();
    const s = beats / 8, much = calm.matches ? 0 : 1;
    for (const one of all(".over, .under, .lit")) one.style.opacity = 1 - Math.random() * 0.2 * much;
    all(".sits").forEach((one, i) => { one.style.transform = `translateY(${(Math.round(Math.sin(s * 1.3 + i * 1.7)) * 0.5 + (talking === one.dataset.who && beats % 4 < 2 ? -2 : 0)) * much}px)`; });
    $(".close").style.transform = talking ? `translateY(${beats % 4 < 2 ? -3 * much : 0}px)` : "";
    $(".lantern").style.transform = `rotate(${Math.sin(s * 1.4) * 3 * much}deg)`;
    $(".spot").style.transform = `translate(${Math.round(Math.sin(s * 0.4) * 3) * much}px,${Math.round(Math.sin(s * 1.7) * 2) * much}px)`;
    $(".two").style.transform = `translate(${Math.round(Math.sin(s * 0.5 + 2) * 2) * much}px,${Math.round(Math.sin(s * 1.5 + 1) * 2) * much}px)`;
  }
  function move(dt) {
    if (!el) return;
    if ((since += dt) >= (calm.matches ? 1 : 0.125)) since = 0, beat();
    if (now !== "dock") return;
    if (rowing !== null) rowing = Math.min(1, rowing + dt / 14);
    const far = rowing ?? 0, k = 1 - 0.72 * far, bobs = calm.matches ? 0 : Math.sin(performance.now() / 625) * 4 * k;
    $(".rows").style.transform = `translate(${-5 + (1 - k) * 40}px,${Math.round(250 - far * 130 + bobs)}px) scale(${k})`;
  }
  function fit() {
    if (!el) return;
    // Side by side on a wide window, and the words under the picture on a tall one. The picture is as big as there's room for, and the words keep their size.
    const { clientWidth: w, clientHeight: h } = el, beside = w > h, k = beside ? Math.min(h / HIGH, (w * 0.58) / WIDE) : Math.min(w / WIDE, Math.max(0.6, (h - 236) / HIGH));
    el.classList.toggle("beside", beside);
    el.style.setProperty("--k", k);
  }

  return {
    load, move, fit,
    get isOpen() { return !!sheet; },
    /** How loud the fire is, from 0 to 1. */
    get fire() { return sheet ? heat : 0; },
    /** Plays one from beginning to end. `script` gets the stage, and this answers with what it answers. It stays there, all black, until `close`. */
    async play(here, script) {
      sheet = sheets.open({ name: "evening", title: "At the fire", html: HTML });
      sheet.shade.classList.add("fireside");
      el = sheet.el.querySelector(".body");
      heat = 0;
      fit();
      beat();
      $(".next").onclick = () => go?.();
      const one = el, out = await script(stage(here));
      if (one !== el) return null;
      clear();
      $(".next").hidden = true;
      $(".black").classList.add("on");
      heat = 0;
      await wait(calm.matches ? 0 : 0.8);
      return out;
    },
    close() {
      sheet?.close();
      sheet = el = go = null;
      now = "";
    },
  };
}

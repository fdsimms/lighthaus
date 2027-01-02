---
paths:
  - "*.css"
  - "src/*art.js"
  - "src/*view.js"
  - "src/*page.js"
  - "src/pictures.js"
  - "src/details.js"
  - "src/scenery.js"
  - "src/coast.js"
  - "src/water.js"
  - "src/sky.js"
  - "src/decay.js"
  - "src/daylight.js"
  - "src/dayland.js"
  - "src/comings.js"
  - "src/fine.js"
  - "src/hammer.js"
  - "src/stare.js"
  - "src/film*.js"
  - "src/opening.js"
  - "src/goodbye.js"
  - "src/meet*.js"
  - "src/debuts.js"
  - "src/eve.js"
  - "src/staged.js"
  - "src/poster.js"
  - "src/shedboard.js"
  - "src/traces.js"
  - "src/island.js"
  - "src/bedtime.js"
  - "src/tunes.js"
  - "src/keys.js"
  - "src/music.js"
  - "src/menu.js"
  - "src/sheets.js"
---

# How it looks and sounds

The island, the art, boards and posters, what moves, intros and long scenes, and the music.

- **Whoever hammers is turned toward what's hammered, and the hammer lands on it** (`src/hammer.js`; the owner's point, 31 December 2026: "the keeper doesn't turn towards what he's hammering"). Something new to repair or build gets a place in `PLACES`, and `test/hammer.test.js` checks it on every size of window.
- **The keeper's face, close up** (`src/stare.js`; the owner's idea) is clay, like the pirates' captain's (the owner's choice, 31 December 2026), and four scenes share it. **Read "The keeper's face" in `docs/intros.md` before you change it.**
- **The opening is shown once, and the goodbye every time he sails home** (`src/opening.js`, `src/goodbye.js`; the owner's ideas, 31 December 2026). **Read the end of `docs/intros.md` before you change one**, a coat, the paint or the music under them.
- **Whoever turns up for the first time gets an intro** (the owner's idea, 31 December 2026): the little thing in the game, a close-up that takes it too seriously, and a card with what it does. **None cuts into a night, and there's one new thing a night** (the owner's choices): a danger is seen the night before,
  once he's in bed, and somebody friendly as their own night starts (`src/debuts.js`, `src/eve.js`). **Read `docs/intros.md` before you change one.** Somebody new needs one in `src/meet.js`, `src/meetwords.js` and `src/staged.js`. A glow or smoke is placed on its picture by hand: look at them whenever a picture is made again.
- **What there is to press or to read is on painted boards, and an intro's card is a poster** (the owner's choice, 31 December 2026: "i like the poster look specifically for the intros, but
  boards for everything else", over a logbook and signal flags). `wood.css` has every board: a new one goes in its list and gets a `--paint`, and what's around it stays with the screen that it's on. They hang in the middle of the window (the owner's choice, 31 December 2026).
  Gold wood is the thing to press, a gold line is what can be had right now, and gray wood is what can't. `src/poster.js` draws the posters, and each of them has a color in `INKS`, which a test checks can be read on.
- **All the music is in D**, and so are the bells and the sirens' song, so that anything can sound over anything (`src/tunes.js`).
- **The music is played on Tinpan's Keys sounds** (the owner's idea, 29 December 2026, over the simple tones it had). `src/keys.js` is a copy, so a voice that changes in
  Tinpan has to be changed here too.
- **Day and night are one scene that changes, never two pictures that fade into each other** (the owner's point, 30 December 2026). A fade showed everything twice while the window moved under it. Now the sun goes down and comes up out of the sea, the light on the
  island changes, and last night's boats sail off. Both views draw the island with `src/daylight.js` and share a clock (`src/pace.js`), so every stone and wave is where the other one had it: something new on the island goes in there. Going to the title or into a new run is a plain cut.
- **Nothing on the sea is there or gone all at once** (the owner's point, 31 December 2026: the cook "appeared for like one second before suddenly disappearing" when the night was over). `things` (`src/view.js`) draws everything through `drawComing` (`src/comings.js`), so something new gets its way in and out there.
  Fading it with `globalAlpha` around the drawing doesn't work: whatever has a lamp sets its own, and the fog and the light draw it again. The night waits until the current has taken whoever is still out there (`CARRIED`).
- **What moves is placed with `fine`** (`src/fine.js`; the owner's point, 29 December 2026: boats and the keeper looked shaky), once, for the whole of it. Rounding a place and how it bobs each for itself made boats hop back up about 60 times a minute.
- **By day he follows a finger that's held down** (`follow`, `src/daypage.js`; the owner's idea, 30 December 2026), and stops when it's let go. **Holding never does anything at what he's next to, only a tap does** (the owner's point, 31 December 2026), and he goes slower the closer he is to it (`paceOf`, `src/island.js`), or he would start and stop. A short press sends him all the way there.
- **The keeper climbs the lighthouse in the evening and comes back down** (`drawUpThere`, `src/view.js`; the owner's idea, 29 December 2026, over being at the top all at once). Once a
  night is over he goes home to bed, and his light goes out (`src/bedtime.js`; the owner's idea, 31 December 2026). With less motion he's just there.
- **Up and down turn the keeper around** (the owner's idea, 29 December 2026): up looks at the sea, down looks at us. Only left and right walk, the ladder included. At night the arrow keys move the light.
- **The ruin has to look like one from far away** (`src/decay.js`; the owner's point, 30 December 2026: "even a little more dilapidated"). So its outline is broken, not only its paint: half the lamp's roof, bites out of the tower, a roof that sags. Each repair
  takes some of that away.
- **The art is detailed** (the owner's pick, 29 December 2026, over a version with flat shapes and fewer things to look at): bricks, rust, roof
  tiles, cracks, dotted shading (`src/details.js`), with the light from the left. People and boats get theirs from
  `rounded` (`src/pictures.js`), on top of what's drawn in their letters. A boat keeps its size when it's drawn again, because seats, lamps and piles of fish are placed by it. Something new gets as much detail. **No gusts to see on the water**: the owner didn't think they read well.
- **Boats are found by their lamps in the dark** (`drawBoatLamp`, `src/view.js`): yellow, and red for pirates, with a glow and a bit of light on the water. Without it a boat that nobody was leading was dark gray on dark blue, and those are the ones to look out for.
- **The sea at night stays quiet** (`night` in `src/water.js`), or rocks, bubbles and boats get lost in it. The moon's path on it is only bright far away (`MOON_PATH`, `src/view.js`).
- **What's lying around comes from the run** (`src/traces.js`): a crate for every 2 supplies, a chalk mark for every night, a wreck when a boat was lost. A crate drops onto the
  pile instead of being there all at once, and a wreck only washes up by day.
- **The rock wall and the flat beach have to be told apart at a glance** (`src/coast.js`; the owner's point, 28 December 2026: they couldn't tell a cliff from a level shore). The day and the
  night draw the same coast.
- **A day and a night start at the lighthouse's door** (28 December 2026: it was the dock, and the owner asked who was working the lamp). Both
  doors can have rooms behind them later (`doors`, `src/place.js`; `isAt`, `src/island.js`). Nothing on the screen says the cottage opens until it does.
- **What can be had right now has to be clear at a glance** (`choice`, `src/daypage.js`; the owner's point, 30 December 2026): a gold frame and a button that says what it does, first in the list. The rest is gray and says what's missing.
- **Parts are as easy to see when they're missing as when they're there, and what they're for has a name** (`src/shedboard.js`; the owner's point, 31 December 2026: "it's hard to see the items you need, and no way to know what you're even looking at in terms of crafting"). A missing part was drawn at a quarter of its strength. Now it has a dotted line
  around an empty place, and one that's there has a check mark. The board on the beach leaves out what each thing does before it covers any words, the keeper or a button.
- **A rope never goes over words, or ends in the sky** (the owner's point, the same day). The Tonight board hangs from the crate and the menu button on an upright phone, and has no ropes when there's no crate, as on the test page.

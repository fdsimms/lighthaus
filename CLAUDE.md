# CLAUDE.md

A small pixel art game about keeping a lighthouse. README.md says how to run it and what's in each file. There are no dependencies and there's no
build step: keep it that way unless the owner says otherwise.

## Rules

- **What happens is decided in `src/sea.js` and `src/island.js`**, which never draw or touch the page, so the tests can play whole nights. `src/view.js` only looks at
  the game. `step` answers with what happened, and `src/main.js` says it, shows it and plays its sound.
- **Anything random in the rules uses `game.random`**, never `Math.random`, so a test plays the same night every time.
- **A change to how hard it is gets `npm run odds` before and after**, with both tables in what you tell the owner. The simulated player has perfect
  aim, so it says whether a night can be won and whether a danger matters, not how hard it is for a person. A new danger gets a test like the one for
  bubbles: minding it has to work clearly better than ignoring it. Sea monsters didn't pass that at first, because boats had sailed past before
  anything came up. Look at the time between a danger and the first boat it gets, too: sirens could start to sing with a boat right next to them.
- **Every run starts with nothing, and losing one adds upgrades that can be offered later** (the owner's choice, 28 December 2026, over permanent
  boosts). A new upgrade goes in `UPGRADES` (`src/upgrades.js`) with an icon and a test that it does what it says, and `npm run odds -- upgrades`
  has to show that it helps. That one uses a player more like a person, because one with perfect aim hardly needs any. Several ideas that sounded
  good lost boats: a wider light that could be seen from farther away drew in boats that nobody was leading.
- **Oil hardly ever runs out** (1 or 2% of the time), so more of it isn't a reward.
- **A danger gives a warning that can be seen in the dark**, for long enough to act on. The player loses a boat by choosing wrong, never by surprise.
- **Screens have no tests.** Check a change in a browser on a phone upright (390 and 320 wide), on one sideways, and on a computer, and say what only a
  real phone can show (touch, sound).
- **A night starts at the lighthouse's door** (28 December 2026: it was the dock, and the owner asked who was working the lamp). Both
  doors can have rooms behind them later (`doors`, `src/place.js`; `isAt`, `src/island.js`). Nothing on the screen says the cottage opens until it does.
- **This repo is public.** No real person's name, email or story in it.

## Words

Plain and literal, American English, no em dashes, one fact per line. Say what happened, then what it means ("A boat hit the rocks. 2 more and it's
over."). Each new thing is explained in one line at the top on the night it first shows up (`TONIGHT`, `src/main.js`).

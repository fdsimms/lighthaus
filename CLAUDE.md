# CLAUDE.md

A small pixel art game about keeping a lighthouse. README.md says how to run it and what's in each file. There are no dependencies and there's no
build step: keep it that way unless the owner says otherwise.

## Rules

- **What happens is decided in `src/sea.js`, `src/kaiju.js`, `src/day.js`, `src/people.js`, `src/ice.js` and `src/island.js`**, which never draw or touch the page, so the tests can play whole nights and days. `src/view.js` only looks at
  the game. `step` answers with what happened, and `src/main.js` says it, shows it and plays its sound.
- **Anything random in the rules uses `game.random`**, never `Math.random`, so a test plays the same night every time.
- **A change to how hard it is gets `npm run odds` before and after**, with both tables in what you tell the owner. The simulated player has perfect
  aim, so it says whether a night can be won and whether a danger matters, not how hard it is for a person. A new danger gets a test like the one for
  bubbles: minding it has to work clearly better than ignoring it. Sea monsters didn't pass that at first, because boats had sailed past before
  anything came up. Look at the time between a danger and the first boat it gets, too: sirens could start to sing with a boat right next to them.
- **There's one way to move everything on the water: it follows the light** (the owner's choice, 31 December 2026: "they should basically just move like any of the other boats, they just shouldn't move on their own"). The player's own boats have the speed, the turning
  and the sight of every other boat, and stay where they are without light. Tapping a boat and then a place was turned down the same day, because "multiple ways to control boats" would be confusing, and so was pressing right on one and dragging it, which is how the lightship and the decoy
  went before. Those two (`STAYS`) are still there on later nights, so a light that's already leading somebody else past them doesn't take them along (`isBusy`, `src/sea.js`). When any light did, the lightship was off its place all night, and
  hardly any runs got home with it on a phone. Only dynamite with powder kegs or a big blast, on the test page, is still dragged.
- **The squid pack, the whale that eats squid and the puffins are only on the test page** (`src/squid.js`, `src/cachalot.js`, `src/puffins.js`; the owner's ideas, 31 December 2026). **Read `docs/animals.md` before you change one**: what each is for, what it's worth, and what the owner said.
  The normal game plays as it did.
- **Play starts the village** (`src/village.js`), and what the game was before it is **arcade mode** (the owner's choices, 2 January 2027). Nothing goes from one to the other. **Read `docs/village.md` before you change it.** Nothing in it says how anybody rows, and nobody is ever said to be dead, only missing.
  What's said at the fire is in `src/eveningwords.js`, and every line has to work whoever is there: `test/village.test.js` plays every evening with everybody who could be missing.
- **Out in the boat is only on the test page** (`src/rowing.js`; the owner's idea, 2 January 2027: "people on the island operate the lighthouse for you, while you go in the boat"): the keeper rows, and somebody from the island works the lamp. The keeper's boat goes where the
  water is held, which is a second way to move something on the water, so it stays a night of its own. Nothing on screen says how anybody works the lamp. In `test/rower.js` a careful rower nearly always gets home and one who rows straight never does; only the cook makes waiting for the light matter much (about 2 in 3 to 9 in 10 get home without it).
- **Once the owner approves a model, its code goes in `clay/` in the next pull request, even when the game doesn't use it yet** (the owner's rule, 1 January 2027), and so does every change to it. What's only in a session's folder is lost when the session ends.
  It gets an entry in `make.py`, which makes its pictures again and compares them, and a row in `clay/README.md`.
- **Something that covers the game is a sheet** (`src/sheets.js`), so that nothing under it can be pressed and Esc works.
- **Ask `calm.matches` (`src/settings.js`) and `body.calm` before something moves by itself, shakes or flashes**, not `prefers-reduced-motion`: Settings can turn it on or off.
- **Anything new can be tried on `test.html`** (the owner's idea, 28 December 2026), the day before a night included. Upgrades and dangers show up there by themselves, from `UPGRADES` and `DANGERS`. Anything
  else that only comes on some nights goes in `usual` (`src/trying.js`), and whether it comes is asked with `isOn` (`src/forecasts.js`), not with the night's number.
- **Nothing covers what it shouldn't** (the owner's point, 28 December 2026: a lit window was drawn over the keeper's head). People are drawn after everything on the island, lights
  included. Words, boards and buttons stay off the keeper, the lighthouse, the sun and the moon, on a phone 320 wide too: words over the island are in a box, and `place.words`,
  `boardAt` and `moonAt` keep the sky clear. A list that needs the room is the exception, while it's open.
- **Screens have no tests.** Check a change in a browser on a phone upright (390 and 320 wide), on one sideways, and on a computer, and say what only a
  real phone can show (touch, sound).
- **The owner likes the fog hiding the rocks ("really fun") and a chaotic last night ("crazy climactic")** (30 December 2026). Keep both when something is made easier or harder.
- **This repo is public.** No real person's name, email or story in it.

## Rules about one part of the game

They're in `.claude/rules/`, one file each. Each loads when a file that its `paths:` match is read or edited. **Read the one for a part before you plan a change to it**, because a plan can come before any file is opened.

| Rules file | Holds |
|---|---|
| `sea.md` | How boats move, the light, fog on the rocks, and what goes after boats. In arcade mode and in the village. |
| `kaiju.md` | The fight on night 8 of arcade mode, and the battleship. |
| `arcade.md` | Runs: supplies, upgrades, forecasts, the day, the ruin, lenses, who moves in, and how hard it all is. |
| `look.md` | The island, the art, boards and posters, what moves, intros and long scenes, and the music. |
| `ice.md` | `ice.html`, a second lighthouse that's a test on its own. |

A new rule about one part goes in its file, or in a new one with `paths:` and a row here. This file is for what applies everywhere. `test/claudeRules.test.js` fails when this file passes 20,000 characters or a rules file passes 38,000 (past about 40,000 a session sees only the start of one), when a path matches nothing, or when this table leaves a file out.

## Words

Plain and literal, American English, no em dashes, one fact per line. Say what happened, then what it means ("A boat hit the rocks. 2 more and it's
over."). Each new thing is explained in one line at the top on the first night there really is any (`NEW`, `src/nightwords.js`): one that was dealt with by day waits for a later night.

Copy says what to do, or something the player can use. The owner took these out (30 December 2026):

- **Lines that sound good and say nothing**: "You have time for 3 things today. Each one changes the night." is now "Get ready for tonight. You can do 3 things before dark."
- **Instructions with an unclear "it" or "them"**: say what to shine the light on, and what happens then.
- **Daily lines that can only be true once**: "There's a week of salt on it" came up the day after he'd cleaned it. A line in `DOING` (`src/daywords.js`) has to be true every day.
- **Letters that say what to do**: one told the owner to feed the monster after they'd befriended it. `FOUND_LETTERS` are things the old keeper remembers, so they can turn up at any time.

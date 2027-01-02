---
paths:
  - "src/sea.js"
  - "src/home.js"
  - "src/day.js"
  - "src/daypage.js"
  - "src/supplies.js"
  - "src/upgrades.js"
  - "src/forecasts.js"
  - "src/prizes.js"
  - "src/people.js"
  - "src/peoplewords.js"
  - "src/nightwords.js"
  - "src/lens*.js"
  - "src/ruin*.js"
  - "src/feats.js"
  - "src/log*.js"
  - "src/saves.js"
  - "src/results.js"
  - "src/trying.js"
  - "src/trypage.js"
  - "src/dinner*.js"
  - "src/fishing*.js"
  - "src/keepsake*.js"
  - "src/main.js"
  - "test/odds.js"
  - "test/nights*.js"
  - "test/player.js"
---

# Arcade mode

Runs: supplies, upgrades, forecasts, the day, the ruin, lenses, who moves in, and how hard it all is.

- **In the game a run starts with nothing but the people who live on the island and what's been repaired, and losing one adds upgrades that can be offered later** (the owner's choice, 28 December 2026, over permanent
  boosts, and 29 December 2026 for the people). It doesn't have to stay that way: "I don't think every run needs to start with nothing" (30 December 2026). So a run may keep more, when the owner has tried it. A new upgrade goes in `UPGRADES` (`src/upgrades.js`) with what it's made of (`needs`), an icon and a test that it does what it says, and `npm run odds -- upgrades`
  has to show that it helps. That one uses a player more like a person, because one with perfect aim hardly needs any. Several ideas that sounded
  good lost boats: a wider light that could be seen from farther away drew in boats that nobody was leading.
- **A new danger gets a forecast** (the owner's pick, 28 December 2026): an entry in `DANGERS` (`src/forecasts.js`) with an icon, and what more and none of it
  means wherever `much` is asked in `sea.js`. Neither of two forecasts may always be the better pick, so compare more and none of it with the others'
  (`npm run odds -- forecasts`). In the fog the simulated person
  remembers four out of five rocks, a bit off (`remember`, `test/player.js`), so a real one who forgets more has a harder time than its numbers say.
- **An upgrade that takes leading is measured over whole runs too** (`npm run odds -- runs`). `-- upgrades` starts with a decoy and a lightship already
  in place, so it leaves out what it costs to take them there.
- **By day there's time for 3 things, and each one changes the night** (`src/day.js`; the owner's idea, 28 December 2026: a cozy island by day, the job at night). The
  sun only moves when something is done, so nothing by day is ever a race. A new thing to do goes in `JOBS` with a place (`src/dayplace.js`), words (`DO`,
  `src/daywords.js`) and a picture (`src/dayart.js`), and it only shows up on days when it's any use. It has to be worth one of three: compare it with the
  others over whole runs, because breakfast with a sailor made runs worse until it took no time. What it does is taken off a danger in `much`, or comes as supplies or parts.
- **Upgrades are built in the shed**, out of what washed up, and no longer picked for free each morning. There's always enough on the beach for one of the three.
- **A night never starts that's lost already.** When there can't be enough supplies for it, the last bit of time is kept for the garden (`mustPick`).
- **A run is won by sailing home** (`src/home.js`; the owner's pick, 28 December 2026). From night 8 the last boat is the keeper's ship (the
  owner's choice over night 10). It has to be led in like any other, and in the morning he goes to it himself or stays another night, so nothing
  ends without the player choosing it. The next keeper has another coat. After a change to how hard it is, look at how many runs still get home (`npm run odds -- runs`).
- **A run ends on a panel of its own, won or lost** (`finish`, `src/main.js`; the owner's point, 28 December 2026). The keeper could walk right away, so the next press
  at a boat walked him off, and that was how the owner found out that it was over. The light goes out as soon as the run is lost. A night ends on one too (`showTally`), and it
  counts up what came of it. Its numbers come from `src/results.js`, which has tests.
- **A run is kept each morning and by day, never in the middle of a night** (`checkpoint`, `src/main.js`). So a night that's left starts over, and the pause
  panel says so. It also means that leaving is a way to try a bad night again, until it's lost. Something new about a run that has to be there the next day goes in `runOf` and `cleanRun` (`src/saves.js`). `ice.html` keeps its run under a name of its own, and `test.html` keeps nothing.
- **Feats and what they unlock never make a night easier** (`src/feats.js`): they're coats, paint and a line in the log.
- **Sailors who are picked up bring 3 supplies, and a boat 4** (`CREW`, `src/supplies.js`; it was 2 until 30 December 2026). With the smaller light, going to get them cost as much as they brought.
- **Four upgrades are only on the test page** (`TRIALS`, `src/upgrades.js`; 29 December 2026), to find out whether a run that plays another way stays fun for longer than one that's only
  safer. The owner tries them before anything else is built on them. For a player more like a person, only half as many runs get home with the giant lamp, since the light that it doubles got smaller
  (30 December 2026). Full holds are too good as they are: 81 to 100% get home instead of 24 to 56%, and one or two more pirate ships a night didn't change that.
- **Dynamite has a set of its own there** (`blast` and `kegs`, both `with: "dynamite"`; the owner's pick, 29 December 2026): a big blast takes everything around it, and each pirate ship that's wrecked
  leaves a keg. The catch is that rocks which are blown up stay gone for the run, that they're also where pirates get wrecked, and that one more pirate ship a night comes for every 4 of them (`morePirates`, `src/forecasts.js`).
  Without that catch dynamite made the game "hazardless" once already. If it moves into the game, `cleared` has to go in `runOf` and `cleanRun` (`src/saves.js`). With the set, dynamite only goes when it's pressed and dragged,
  because it blew up the boats it followed the light with.
  About as many runs get home with the whole set as without dynamite: 13, 43 and 43% on a phone upright, sideways and on a computer, against 20, 32 and 54%. One more ship for every 6 rocks made it 25, 51 and 47%.
- **The lighthouse is a ruin when the first keeper gets there** (`src/ruin.js`; the owner's idea, 30 December 2026, tried on `test.html` first). What's repaired stays repaired in later runs, and with
  all of it repaired it's a lighthouse like any other and never better, or runs would get easier and easier. So a repair costs this run supplies and a third of a day, for the ones after it. Two of the four are about leading (lens, gears) and two
  about supplies (tank, dock). When the tank only ran dry and the dock only turned boats around, they cost hardly any boats, and making both worse was tedious: 20 turns a night. For a player more like a person, a first run gets to about
  night 4, and by the third or fourth it's like any other run (`npm run odds -- ruin`).
- **What's still broken is kept outside the run** (`broken`, `src/saves.js`), like the people are, and only a repair changes it. A run also keeps what's broken in it, because one from before the ruin has nothing broken.
- **A lens is another way to play a whole run, and never a better one** (`src/lens.js`; the owner's pick, 30 December 2026). Once everything was repaired every run played the same, so the keeper picks one before each run (`showLenses`, `src/lenspage.js`), as soon as
  the cracked lens is repaired. There are two: the clear one, and the warning one, which boats flee from. As many runs have to get home with each, more or less (`npm run odds -- lenses`): on a phone upright, sideways and on a computer it's 18, 38 and 61% with the clear one,
  and 21, 33 and 53% with the warning one. One more boat a night made it far too good (61 to 97%).
- **No lens with two lights** (the owner's choice, 30 December 2026: "the twin light is too crazy"). It was on the test page. As many runs got home as with the clear one, so it's how it plays that was wrong and not how hard it is. The cracked lens still throws two, because that's what's broken about it.
- **What's said about the light has to be true with a warning lens too** (`PUSHED` and `sirenWords`, `src/nightwords.js`): "boats follow it" and "lead it" are wrong then. Say "get" or "bring", which are true for both, or give it words of its own there. The player's own boats always follow the light, which is said when one goes out (`STILL_LED`), and so do the ones on the icy sea. Name them: "your own boats" was taken for every boat but the pirates.
- **Help that takes no time never takes a whole danger away** (the owner's point, 30 December 2026: "no pirates coming is HUGE"). With the pirate's help there were none all night, so picking "more pirates" got rid of the other danger and then of
  the pirates too, and a run was won that way. Now pirates let one boat go (`letGo`, `src/sea.js`), only boats close to the sirens hear them (`HEARS`), and the cook has 1 supply and not 2. Helpers go in `eased`, which only
  lowers `much` for the sea monsters (`src/forecasts.js`).
- **More of a danger has to cost boats, or picking it is no risk.** A night with more sea monsters had about one in six more of them, and nobody lost more boats: one that stays where it is was as easy to go around as ever. More at once, or sooner, changed little too. Now they're big (`reachOf`,
  `src/sea.js`; the owner's choice, 30 December 2026): they reach 1.4 times as far and stay up for 5 seconds instead of 3. How far one reaches is only in `reachOf`, so its bubbles, its shape in the light and its ring of dots always show it.
  Thick fog had the same fault: more of it drifted in, over rocks that had fog on them already. Now the patches on the rocks are bigger and close sooner (`THICK`, `src/veil.js`; the owner's choice, 31 December 2026). Cleaning the lens by day undoes that, as feeding a monster does for the big ones.
  Compare them with an upgrade or three on night 8. Without any, so many boats sink anyway that no danger seems to matter.
- **A worse night brings something** (`src/prizes.js`; the owner's choice, 31 December 2026, after it was on the test page), because decisions didn't "matter that much" and one forecast was simply less bad. One of the two brings 2 supplies, the parts for an upgrade
  or time for one more thing, and then the other danger comes too. The other one is a quiet night, where the other danger stays away. Neither may always be the better pick (`npm run odds -- prizes`). When both brought something, or it was 4 supplies, runs got far
  too easy: a boat's worth of supplies every night got 68, 72 and 92% home on a phone upright, sideways and on a computer, instead of 30, 47 and 63%. The simulated player takes it when the run is short of it (`PICKS`, `test/player.js`).
- **On nights 3, 5 and 7 one more boat comes, with an upgrade on it and no supplies** (`sendLoad`, `src/sea.js`; the owner's choice, 30 December 2026: "Put the upgrade boat in the game"). It has a green lamp, and what's on it works as soon as it's in. Losing it
  leaves no sailors in the water, or sinking it would bring supplies. **It has a gap of its own, and the boats after it come later.** Halfway between two others, 6 to 11 in 100 more of the supply boats were lost on night 3. Now 29%, 35% and 60% of runs get home, instead of 18%, 33% and
  52% without it (240 each, `npm run odds -- loads`). Neither going for it first nor leaving it until there are enough supplies did better for the simulated player than taking the closest boat, so whether it's a real choice is for a person to say.
- **Fishing up close is only on the test page** (`src/fishingart.js`; the owner's idea, 31 December 2026: "making the lighthaus fishing mini game look like the cutscenes"). When to pull is the same as in the game (`src/fishing.js`), and only a few steps are added: the fish coming up out of the water, each fish up close, his face when he pulled too early, and
  the monster's eye. Without its pictures it looks as it does in the game. His coat is yellow in its pictures, so before it goes in the game it needs `src/dye.js`, as his other close-ups have.
  What's in the bucket is what was caught, in whatever order that was (`BUCKETS`).
- **A run ends when supplies run out** (`src/supplies.js`; the owner's idea and choice, 28 December 2026, over three lost boats). Whether it's lost is asked with `isLost`, never by
  counting `lost`, and it is as soon as the boats that are left can't bring enough for the night, so nobody plays on in a lost run. With the ship home in, too little left
  still gets him home. After a change to what boats bring or nights use, look at `npm run odds -- runs`: 1 less a night was enough to make it much easier. On the icy sea it's
  still three lost boats.
- **On the test page supplies can be oil, and the cook makes dinners** (`src/dinners.js`; the owner's pick, 31 December 2026). **Read `docs/dinners.md` before you change them**: coffee, a stew to throw and a pie that's a bomb,
  what each is worth, and what the owner chose. The normal game plays as it did. No dinner may be the one to always pick. No names or pictures from the show that the pie reminds people of.
- **Only a few particular people move in, never every sailor** (`src/people.js`; the owner's choice, 28 December 2026). Each gets here in their own way and helps with one thing.
  Once in, they stay for good, in every run after it too (the owner's choice, 29 December 2026, over leaving when the run ends), so look at runs that start with everybody there as well.
  One moves in per run at most (`joined`; the owner's choice, the same day, over as many as come), because all five were there after about 2 runs, and then nobody new came. Getting them costs light at night, and one helps a day and nobody two days in a row, so both are choices. A new one goes in `PEOPLE`, `FOLK`
  (`src/peoplewords.js`), `src/pictures.js` and `src/dayart.js`, and leaving them out there has to work worse over whole runs (`npm run odds -- runs`).
- **When a keeper sails home he can leave one of three things for the ones after him** (`src/keepsakes.js`; the owner's pick, 30 December 2026, and in the game since the 31st). **Read `docs/leave-behinds.md` before you change it.** They only change how the island looks,
  never how hard a night is. The knit hat isn't one of the three. Something new on the island has to be checked with all of them there.

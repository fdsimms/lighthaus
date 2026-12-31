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
- **In the game a run starts with nothing but the people who live on the island and what's been repaired, and losing one adds upgrades that can be offered later** (the owner's choice, 28 December 2026, over permanent
  boosts, and 29 December 2026 for the people). It doesn't have to stay that way: "I don't think every run needs to start with nothing" (30 December 2026). So a run may keep more, when the owner has tried it. A new upgrade goes in `UPGRADES` (`src/upgrades.js`) with what it's made of (`needs`), an icon and a test that it does what it says, and `npm run odds -- upgrades`
  has to show that it helps. That one uses a player more like a person, because one with perfect aim hardly needs any. Several ideas that sounded
  good lost boats: a wider light that could be seen from farther away drew in boats that nobody was leading.
- **Special boats are upgrades the player sends out and leads with the light** (the owner's idea, 28 December 2026, over dynamite that only took rocks
  away, which left hardly any danger). A new kind goes in `SPECIALS` (`src/sea.js`) and `specials` (`src/pictures.js`). One button sends them
  out, one at each press, and shows which is next.
- **There's one way to move everything on the water: it follows the light** (the owner's choice, 31 December 2026: "they should basically just move like any of the other boats, they just shouldn't move on their own"). The player's own boats have the speed, the turning
  and the sight of every other boat, and stay where they are without light. Tapping a boat and then a place was turned down the same day, because "multiple ways to control boats" would be confusing, and so was pressing right on one and dragging it, which is how the lightship and the decoy
  went before. Those two (`STAYS`) are still there on later nights, so a light that's already leading somebody else past them doesn't take them along (`isBusy`, `src/sea.js`). When any light did, the lightship was off its place all night, and
  hardly any runs got home with it on a phone. Only dynamite with powder kegs or a big blast, on the test page, is still dragged.
- **A boat that has been led to the dock goes on in** (`isGoingIn`, `src/sea.js`; the owner's point, 31 December 2026: "i get them close to the dock but all of a sudden they're back out to sea"). It saw the light go to the next boat, and turned right around after it: with the light put down a bit
  behind it, 70% of the boats that were 35 from the dock went back out, and now none do. From closer than `HOMEWARD`, and pointed at the dock, only a light right on it takes it back out. One that's closer to the dock than it is still leads it, around a rock for example. It isn't the dock lamp, which brings in a boat that's going anywhere, and around rocks.
  **No boat turns right around by itself for something small**: in the dark they go past each other, and one that has forgotten the light only turns to a rock that's ahead of it. Ignoring every light that's behind a boat, anywhere, made them turn around more. `test/turning.test.js`.
- **The lightship is a harbor, not a place to wait.** Boats that only waited at it still had to be led in, several at once, and more were lost than
  without it. It doesn't work close to the dock, where it brought in one boat after the other.
- **The lightship is out at sea by the time it's dark** (`anchorOut`, `src/sea.js`; the owner's idea, 31 December 2026: "a place that will be somewhat useful and you don't even have to move it"). It sails out in the evening. When it had to be led out like any other boat, it wasn't in place until
  about night 4, and 26, 43 and 59% of runs got home with it (phone upright, sideways, computer), against 25, 43 and 62% without one. How far out it goes decides what it's worth: 26, 38 and 55% close to the dock, and 48, 71 and 78% as far out as it can be. Now it's in between, 27, 52 and 78%,
  so it's worth about what it was (30, 63 and 71%), and leading it farther out is still worth something.
- **The kaiju comes on night 8 of every run, before anybody else** (`hasKaiju`, `src/forecasts.js`; the owner's idea and choice, 31 December 2026: "put the kaiju fight in the game"). The whole night comes after it, with the ship home last (`goesOn`, `src/sea.js`). If it gets to the lighthouse, the run is over. **The light never has to be on the kaiju**: the guns lock on by
  themselves while the ship is in the ring around it, and once they have, they always fire (the owner's choice, 31 December 2026, over having to shine the light on the kaiju: "maybe we just should have to focus on getting the ship into firing position"). When the ship shoots has to be plain to see: the ring fills in, a frame closes in on the kaiju, and
  it goes red. **It takes six hits and shrugs off the first**: what they do to it adds up,
  and it goes under only once, halfway (the owner's choice, 31 December 2026, over going under after every hit: "you shouldn't be able to do that much visible damage to it after one strike"). For the simulated player, leading the ship away from the tail wins 100, 100 and 95% of the fights in about a minute (phone upright,
  sideways, computer), ignoring the tail 8, 10 and 3%, and never leading the ship none. No oil is used during the fight, and nobody else sails in until it's over.
- **The battleship never stands still** (the owner's choice, 31 December 2026: "making it stop in its tracks makes it feel less dynamic"). Without the light it sails on, around rocks and the kaiju (`cruise`, `src/sea.js`), but it isn't after the kaiju and doesn't see the tail. So the tail comes up where the ship is going, follows it for half of
  the warning, and then stays put, which is the time to turn away. A ship that doesn't sail onto rocks slides along them (`slideBy`): taking its step back instead left it stuck there for a third of the time. Having to steer it around rocks is kept "in our back pockets" (the owner), for when the fight is too easy.
- **A boat that sails in has time before the first rock** (`untilRock`, `src/sea.js`), and doesn't turn to one until it has been there for `NEW` seconds. Half of them used to be on a rock within 4 seconds, whatever anybody did.
- **The kaiju has to stay a creature of its own** (the owner's point, 31 December 2026): an anglerfish with crab's claws and a lobster's tail, in a shell with coral and a mast on it, and a light on its forehead. The first one stood upright, with a
  lizard's head and a row of plates down its back, which was too close to Godzilla. Don't draw or name anything after a character or a creature from a film, a game or a book.
- **The kaiju goes around on the water like a boat**, in rings that get closer to the lighthouse, and breaks every rock it runs into (both the owner's choice, 31 December 2026). It was nearly twice as big before, and hid the battleship ("this part is impossible, i have no idea where the boat is"). **How close it is can be seen the whole time**
  (`src/kaijuway.js`; the owner's point, 31 December 2026), and for the last ten seconds or so it goes straight in, with a bell, arrows and its music (`kaiju`, `src/tunes.js`) at its fastest. **Nothing on the water may be behind it**: it steers so that nobody is (`wayAround`), the water it pushes aside takes along whoever would be (`washAside`), and a light on its body isn't on the water, so nothing follows it there (`isOnIt`). A simulated player knows where
  everything is, seen or not, so it can't tell when a person can't see something: measure what's covered, as `test/kaiju.test.js` does.
- **The squid pack is only on the test page** (`src/squid.js`; the owner's idea, 31 December 2026: "maybe a pack humboldt squids that attack or something"). What makes it different from the other dangers is that the light itself brings it: six of them swim to the light, and while it's
  on a boat they grab the boat, slow it down and pull it under in about 4 seconds. The answer is to leave that boat in the dark and lead them off, not only to put the light down, which hardly helps. When
  they stayed up all night, leading them off took so long that it lost more boats than they did. So once they're far enough from every boat (`AWAY`) and the light goes out or is on a boat again, they go down and come up somewhere else later. They only flash, deep down, for 4 seconds first (`DEEP`), far from every boat, and never come close to the dock.
  Boats lost on nights 4, 6 and 8 without them, led off and ignored (phone upright, sideways, computer; `npm run odds -- squid`): 27, 24 and 56%, 25, 30 and 65%, 14, 19 and 42% with perfect aim, and 41, 39 and 50%, 48, 53 and 60%, 30, 36 and 52% for a player more like a person.
  **They keep up with a light that's leading them, for as long as it does** (`KEEPS`; the owner's point, 31 December 2026: "they lose track of my light sooner than i want as i lead them away"). They saw it from only 53 of the game's pixels away and swim 26 a second, so anybody dragging it at a normal speed lost them in under a second,
  and as soon as they were far enough away they dove with the light still on them. Now the game says when it's far enough (`squidFar`). A light that jumps to another boat still leaves them behind. About as many boats are lost as before. A simulated player's light jumps, so it says nothing about dragging: drag it at a steady speed in a test, as `test/squid.test.js` does.
  With a warning lens they're after boats in the dark, and only a light right on them gets them off (`SCARED`, `OFF`). From farther away, no boat that was being pushed ever had any on it, and they were no danger at all.
- **The whale that eats squid is only on the test page** (`src/cachalot.js`; the owner's idea, 31 December 2026: "the squid, puffins, and whale make me feel like we should implement those into the actual game somehow"). She's a way to fight back: she follows the light like everything else, so does the squid pack, and bringing them together is what there is to do. From close by (`SMELLS`)
  she goes after them by herself, and the light can go back to the boats. She only comes when squid do, a few seconds after them, far from every boat, and she never hurts one: she goes under it. What she eats is gone for the night, and of a pack that gets away only the rest come back. The killer whales on the icy sea are `whales`, so she's `cachalot` in the code.
  Boats lost on night 4 with two packs, for a player with perfect aim (phone upright, sideways, computer; `npm run odds -- whale`): led to her 8, 1 and 2%, led off with no whale there 6, 0 and 2%, ignored with her there 46, 47 and 25%, and ignored without her 75, 70 and 34%. So with the clear lens leading them to her is about as good as leading them off, and takes about half as long.
  With a warning lens she's worth a lot more: 19, 18 and 11% when they're pushed to her, against 22, 31 and 32% without her. If she smells squid from farther away, she finds them on her own, and there's nothing left to do.
- **They have to be told apart, one by one** (`src/squidart.js`): a dark edge around each, `ROOM` between them, and on a boat its sail and lamp stay free. Close together without an edge they were a red smear. They flash less than twice a second, and not with less motion.
- **The keeper's face, close up** (`src/stare.js`; the owner's idea, 31 December 2026) is extremely detailed pixel art, where everything else is simple. What makes it funny is the way there (the owner's point): the music stops, the kaiju's steps come closer, and the two of them look at each other, closer at every cut, in the game's own big pixels. So
  the last thing before his face is him at his simplest. His hat has to look like a fisherman's rain hat, with a crown and a brim all around, and be seen whole once. Every pixel of a picture is a whole number of the screen's own, never blurred. It's shown once, a press skips it, and the game goes on without it when its pictures haven't come yet.
- **His face is clay, like the pirates' captain's** (the owner's choice, 31 December 2026: "it's almost more like early 3d animation/claymation looking", over the first one, whose red veins looked "crazy"): one big
  round nose, bags under his eyes, rough brows and a beard, lit from the left. It's in the kaiju's scene, the ship home's intro, the opening and the goodbye, so all four change together. Those pictures are made of a model that isn't in this repo.
- **The opening is shown once, when Play is pressed for the first time** (`src/opening.js`; the owner's idea, 31 December 2026: it "establishes the setting and shows a nice view of the lighthouse, with a little bit of "dread on the horizon" vibe towards the end").
  Not before the title, because a browser plays no sound until something is pressed. The dread is the light on the kaiju's forehead, far out (the owner's choice, over a storm and over the last keeper's empty boat), and nobody says what it is.
- **The goodbye comes after his little wave at the dock, never instead of it** (`src/goodbye.js`; the owner's idea, the same day: "momentous", "in addition to the cute little wave animation we already have"), every time he sails home. The opening's tune stops
  a bar early, and the goodbye gets that bar, just when the lamp finds him: `test/film.test.js` checks that they still meet when a shot gets longer.
- **Both are long, so a stray press doesn't skip them.** They have a Skip button, and Escape works. Their sounds are short, or they'd go on after a skip. When their pictures don't come within 5 seconds, the game goes on without them.
- **In both, and in his close-ups, he's in the coat he has in the game**, and so is the next keeper's sleeve, and the lighthouse has the paint that was picked. `src/dye.js` does that with the light that's kept in `src/filmparts.js`, so a new coat or paint needs nothing there.
- **Whoever turns up for the first time gets an intro** (the owner's idea, 31 December 2026: "a \"new challenger appeared!\" sort of vibe"): the little thing in the game, a close-up that takes it too seriously, and a card with what it does. **Read `docs/intros.md` before you change one**: it has what the owner chose for each of them, who's funny and why,
  and what was turned down. Somebody new needs one in `src/meet.js`, `src/meetwords.js` and `src/staged.js`. A glow, a twinkle or smoke is placed on its picture by hand, so look at them whenever a picture is made again. On the test page they only come up when that's turned on there (`intros`, `src/trying.js`).
- **A new danger gets a forecast** (the owner's pick, 28 December 2026): an entry in `DANGERS` (`src/forecasts.js`) with an icon, and what more and none of it
  means wherever `much` is asked in `sea.js`. Neither of two forecasts may always be the better pick, so compare more and none of it with the others'
  (`npm run odds -- forecasts`). In the fog the simulated person
  remembers four out of five rocks, a bit off (`remember`, `test/player.js`), so a real one who forgets more has a harder time than its numbers say.
- **From night 2, fog covers every rock once it's dark, and the light cuts through it** (`src/veil.js`; the owner's choice, 30 December 2026: "Put fog in the game", after a run with it on the test page). It started with rocks that can't be
  seen in the dark. When they faded away it was "awkward that the rocks disappear out of nowhere", so now the fog can be seen coming in. It closes again a few seconds after the light has moved on, and there's no other way to look (the owner: "my idea was that the light would cut
  through the fog"): for a day a tap parted it and holding the light didn't. There's time to clean the lens on every day before a night with fog (the owner's choice, 30 December 2026, over only from night 7), and then a patch is gone until morning once the light has been on its rock (`clears`). It used to open more of it, for longer, which saved as many boats but could hardly be noticed. Over whole runs it's a fair choice: they get about as far with it as without, and not as far when it's the first thing every day. From night 7 more of it drifts in (`src/fog.js`), which parts in the same way, and that's the only fog that the forecast is about. The icy sea has none.
- **Fog hides the rocks, and nothing else** (the owner's idea, 29 December 2026, over rocks that stay visible and boats that can't see the light in there). It used to be only a picture, and the owner couldn't tell what it was for. So the sea is clear when a
  night starts, and a boat that's about to hit something still says so. Anything new that sits on a rock is drawn over the fog (`drawOnRock`, `src/view.js`).
- **What the fog does to how hard it is** (`npm run odds -- veils`): for a player more like a person, about 19, 28 and 50% of runs get home on a phone upright, sideways and on a computer, against 28, 34 and 66% without it, and 4, 9 and 18% for one who takes no notice of what
  the light shows. First runs, with everything broken, get as far as they did. Shining it ahead before leading a boat on made no difference that wasn't chance.
  A warning lens opens more of it, for longer (`FLEES`). Without that a warning light, which is behind the boats and never shows what's ahead, got about half as many runs home as the clear lens. 8 in 10 boats that hit a rock are being led at the time, mostly with the rock in sight, so the simulated player says little about what seeing more is worth to a person.
  The patches get smaller when there are more rocks, and stay apart (`layVeils`): at one size, seven of them were one cloud over the whole sea, and nobody could tell where a rock was.
- **An upgrade that takes leading is measured over whole runs too** (`npm run odds -- runs`). `-- upgrades` starts with a decoy and a lightship already
  in place, so it leaves out what it costs to take them there.
- **Whatever moves a boat by itself lets go when there's a monster or pirates near it** (`isHunted`; the owner's point, 28 December 2026). The dock lamp
  used to pull boats back into the bubbles they were being led away from.
- **Pirates only come in far from every boat, and can't take one for 6 seconds** (`PIRATES_ROOM`, `ARRIVING`; the owner's point, 28 December 2026). They came
  in right next to boats, which nobody could save. They wait for room, and come over the horizon as well as from the left.
- **A fishing boat stays where it is until its nets are full** (the owner's choice, 28 December 2026, over a light that comes back calling it away early).
  So it has to be guarded from pirates. No sea monster comes up near it, because it can't get away.
- **Sirens only sing on a rock far from the dock** (`farOut`; the owner's point, 28 December 2026), or their song brings the boats in for you.
- **The keeper doesn't fall asleep** (the owner's choice, 29 December 2026, over one who nodded off until he was pressed). It caught them off guard, and it stopped what they were
  doing instead of adding to it. A new danger is something to deal with out on the water, with the light.
- **By day there's time for 3 things, and each one changes the night** (`src/day.js`; the owner's idea, 28 December 2026: a cozy island by day, the job at night). The
  sun only moves when something is done, so nothing by day is ever a race. A new thing to do goes in `JOBS` with a place (`src/dayplace.js`), words (`DO`,
  `src/daywords.js`) and a picture (`src/dayart.js`), and it only shows up on days when it's any use. It has to be worth one of three: compare it with the
  others over whole runs, because breakfast with a sailor made runs worse until it took no time. What it does is taken off a danger in `much`, or comes as supplies or parts.
- **Upgrades are built in the shed**, out of what washed up, and no longer picked for free each morning. There's always enough on the beach for one of the three.
- **A night never starts that's lost already.** When there can't be enough supplies for it, the last bit of time is kept for the garden (`mustPick`).
- **A run is won by sailing home** (`src/home.js`; the owner's pick, 28 December 2026). From night 8 the last boat is the keeper's ship (the
  owner's choice over night 10). It has to be led in like any other, and in the morning he goes to it himself or stays another night, so nothing
  ends without the player choosing it. The next keeper has another coat. After a change to how hard it is, look at how many runs still get home (`npm run odds -- runs`).
- **Leading boats one at a time has to work better than leading them in a bunch** (the owner's point, 28 December 2026). That's why both boats sink when
  two hit each other: when only one did, the other came back for its sailors, and bunching was as good as before. A player who bunches is `gathers` in
  `test/player.js`. In the dark boats steer clear of each other, so a crash is always the player's doing.
- **A run ends on a panel of its own, won or lost** (`finish`, `src/main.js`; the owner's point, 28 December 2026). The keeper could walk right away, so the next press
  at a boat walked him off, and that was how the owner found out that it was over. The light goes out as soon as the run is lost. A night ends on one too (`showTally`), and it
  counts up what came of it. Its numbers come from `src/results.js`, which has tests.
- **Something that covers the game is a sheet** (`src/sheets.js`), so that nothing under it can be pressed and Esc works.
- **What there is to press or to read is on painted boards, and an intro's card is a poster** (the owner's choice, 31 December 2026: "i like the poster look specifically for the intros, but
  boards for everything else", over a logbook and signal flags). `wood.css` has every board: a new one goes in its list and gets a `--paint`, and what's around it stays with the screen that it's on. They hang in the middle of the window (the owner's choice, 31 December 2026).
  Gold wood is the thing to press, a gold line is what can be had right now, and gray wood is what can't. `src/poster.js` draws the posters, and each of them has a color in `INKS`, which a test checks can be read on.
- **A run is kept each morning and by day, never in the middle of a night** (`checkpoint`, `src/main.js`). So a night that's left starts over, and the pause
  panel says so. It also means that leaving is a way to try a bad night again, until it's lost. Something new about a run that has to be there the next day goes in `runOf` and `cleanRun` (`src/saves.js`). `ice.html` keeps its run under a name of its own, and `test.html` keeps nothing.
- **Feats and what they unlock never make a night easier** (`src/feats.js`): they're coats, paint and a line in the log.
- **All the music is in D**, and so are the bells and the sirens' song, so that anything can sound over anything (`src/tunes.js`).
- **The music is played on Tinpan's Keys sounds** (the owner's idea, 29 December 2026, over the simple tones it had). `src/keys.js` is a copy, so a voice that changes in
  Tinpan has to be changed here too.
- **Ask `calm.matches` (`src/settings.js`) and `body.calm` before something moves by itself, shakes or flashes**, not `prefers-reduced-motion`: Settings can turn it on or off.
- **Day and night are one scene that changes, never two pictures that fade into each other** (the owner's point, 30 December 2026). A fade showed everything twice while the window moved under it. Now the sun goes down and comes up out of the sea, the light on the
  island changes, and last night's boats sail off. Both views draw the island with `src/daylight.js` and share a clock (`src/pace.js`), so every stone and wave is where the other one had it: something new on the island goes in there. Going to the title or into a new run is a plain cut.
- **Nothing on the sea is there or gone all at once** (the owner's point, 31 December 2026: the cook "appeared for like one second before suddenly disappearing" when the night was over). `things` (`src/view.js`) draws everything through `drawComing` (`src/comings.js`), so something new gets its way in and out there.
  Fading it with `globalAlpha` around the drawing doesn't work: whatever has a lamp sets its own, and the fog and the light draw it again. The night waits until the current has taken whoever is still out there (`CARRIED`).
- **What moves is placed with `fine`** (`src/fine.js`; the owner's point, 29 December 2026: boats and the keeper looked shaky), once, for the whole of it. Rounding a place and how it bobs each for itself made boats hop back up about 60 times a minute.
- **By day he follows a finger that's held down** (`follow`, `src/daypage.js`; the owner's idea, 30 December 2026), and stops when it's let go. **Holding never does anything at what he's next to, only a tap does** (the owner's point, 31 December 2026), and he goes slower the closer he is to it (`paceOf`, `src/island.js`), or he would start and stop. A short press sends him all the way there.
- **The keeper climbs the lighthouse in the evening and comes back down in the morning** (`drawUpThere`, `src/view.js`; the owner's idea, 29 December 2026, over being at the top all at once). With less motion he's
  just there.
- **Up and down turn the keeper around** (the owner's idea, 29 December 2026): up looks at the sea, down looks at us. Only left and right walk, the ladder included. At night the arrow keys move the light.
- **There's one light, and no button makes it narrower** (the owner's choice, 30 December 2026, over a Narrow button that was there from night 2). A narrow light leads one boat out of a few, so with a button for it anyone could "upgrade
  your light at will". The one there is (`USUAL`, `src/sea.js`) is much smaller than the wide one was, because leading one boat is what the game is about. A wider light isn't a reward either: with the giant lamp a simulated
  person now loses more boats than without. So the key, which made it wider for 10 seconds, is gone too (the owner's choice, the same day, over a key that makes one boat faster). The icy sea still has the wide one, to melt the ice with.
- **Without oil the light goes out, again and again** (`GUTTERS`, `src/sea.js`; the owner's point, 30 December 2026). It used to get small instead, and that was "almost advantageous": no oil all night lost no more boats than a full tank. Oil
  hardly ever runs out (1 or 2% of the time) unless the tank leaks, so more of it isn't a reward. With a giant lamp it does most nights.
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
- **The ruin has to look like one from far away** (`src/decay.js`; the owner's point, 30 December 2026: "even a little more dilapidated"). So its outline is broken, not only its paint: half the lamp's roof, bites out of the tower, a roof that sags. Each repair
  takes some of that away.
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
- **A danger gives a warning that can be seen in the dark**, for long enough to act on. The player loses a boat by choosing wrong, never by surprise.
- **On nights 3, 5 and 7 one more boat comes, with an upgrade on it and no supplies** (`sendLoad`, `src/sea.js`; the owner's choice, 30 December 2026: "Put the upgrade boat in the game"). It has a green lamp, and what's on it works as soon as it's in. Losing it
  leaves no sailors in the water, or sinking it would bring supplies. **It has a gap of its own, and the boats after it come later.** Halfway between two others, 6 to 11 in 100 more of the supply boats were lost on night 3. Now 29%, 35% and 60% of runs get home, instead of 18%, 33% and
  52% without it (240 each, `npm run odds -- loads`). Neither going for it first nor leaving it until there are enough supplies did better for the simulated player than taking the closest boat, so whether it's a real choice is for a person to say.

- **Anything new can be tried on `test.html`** (the owner's idea, 28 December 2026), the day before a night included. Upgrades and dangers show up there by themselves, from `UPGRADES` and `DANGERS`. Anything
  else that only comes on some nights goes in `usual` (`src/trying.js`), and whether it comes is asked with `isOn` (`src/forecasts.js`), not with the night's number.
- **Fishing up close is only on the test page** (`src/fishingart.js`; the owner's idea, 31 December 2026: "making the lighthaus fishing mini game look like the cutscenes"). When to pull is the same as in the game (`src/fishing.js`), and only a few steps are added: the pull, each fish, his face when he pulled too early, and
  the monster's eye. Without its pictures it looks as it does in the game. His coat is yellow in its pictures, so before it goes in the game it needs `src/dye.js`, as his other close-ups have.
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
- **Nothing covers what it shouldn't** (the owner's point, 28 December 2026: a lit window was drawn over the keeper's head). People are drawn after everything on the island, lights
  included. Words, boards and buttons stay off the keeper, the lighthouse, the sun and the moon, on a phone 320 wide too: words over the island are in a box, and `place.words`,
  `boardAt` and `moonAt` keep the sky clear. A list that needs the room is the exception, while it's open.
- **`ice.html` is a test on its own** (28 December 2026), to find out whether a second lighthouse can be as much fun as the first, before a trip along the coast is
  built. Nothing in it changes the first game, and `icy` is what turns it on.
- **Things have to move on the ice.** In the first version the light melted a way and the boats waited for it. The owner wasn't sold: it was "way less kinetic", and they
  couldn't tell how they'd lose (28 December 2026). Now boats sail as in the first game and sink on ice, and killer whales hunt them (the owner's idea, the
  same day) until they're led to the fish. Whales ram a boat first and only sink it the second time, because most of the boats they sank at once had just come in.
  So far it's the whales that matter: a simulated player who ignores the ice loses about as many boats as one who minds it (`npm run odds -- ice`).
- **The art is detailed** (the owner's pick, 29 December 2026, over a version with flat shapes and fewer things to look at): bricks, rust, roof
  tiles, cracks, dotted shading (`src/details.js`), with the light from the left. People and boats get theirs from
  `rounded` (`src/pictures.js`), on top of what's drawn in their letters. A boat keeps its size when it's drawn again, because seats, lamps and piles of fish are placed by it. Something new gets as much detail. **No gusts to see on the water**: the owner didn't think they read well.
- **Boats are found by their lamps in the dark** (`drawBoatLamp`, `src/view.js`): yellow, and red for pirates, with a glow and a bit of light on the water. Without it a boat that nobody was leading was dark gray on dark blue, and those are the ones to look out for.
- **The sea at night stays quiet** (`night` in `src/water.js`), or rocks, bubbles and boats get lost in it. The moon's path on it is only bright far away (`MOON_PATH`, `src/view.js`).
- **When a keeper sails home he can leave one of three things for the ones after him** (`src/keepsakes.js`; the owner's pick, 30 December 2026, and in the game since the 31st). **Read `docs/leave-behinds.md` before you change it.** They only change how the island looks,
  never how hard a night is. The knit hat isn't one of the three. Something new on the island has to be checked with all of them there.
- **What's lying around comes from the run** (`src/traces.js`): a crate for every 2 supplies, a chalk mark for every night, a wreck when a boat was lost. A crate drops onto the
  pile instead of being there all at once, and a wreck only washes up by day.
- **The rock wall and the flat beach have to be told apart at a glance** (`src/coast.js`; the owner's point, 28 December 2026: they couldn't tell a cliff from a level shore). The day and the
  night draw the same coast.
- **Screens have no tests.** Check a change in a browser on a phone upright (390 and 320 wide), on one sideways, and on a computer, and say what only a
  real phone can show (touch, sound).
- **A day and a night start at the lighthouse's door** (28 December 2026: it was the dock, and the owner asked who was working the lamp). Both
  doors can have rooms behind them later (`doors`, `src/place.js`; `isAt`, `src/island.js`). Nothing on the screen says the cottage opens until it does.
- **What can be had right now has to be clear at a glance** (`choice`, `src/daypage.js`; the owner's point, 30 December 2026): a gold frame and a button that says what it does, first in the list. The rest is gray and says what's missing.
- **Parts are as easy to see when they're missing as when they're there, and what they're for has a name** (`src/shedboard.js`; the owner's point, 31 December 2026: "it's hard to see the items you need, and no way to know what you're even looking at in terms of crafting"). A missing part was drawn at a quarter of its strength. Now it has a dotted line
  around an empty place, and one that's there has a check mark. The board on the beach leaves out what each thing does before it covers any words, the keeper or a button.
- **A rope never goes over words, or ends in the sky** (the owner's point, the same day). The Tonight board hangs from the crate and the menu button on an upright phone, and has no ropes when there's no crate, as on the test page.
- **The owner likes the fog hiding the rocks ("really fun") and a chaotic last night ("crazy climactic")** (30 December 2026). Keep both when something is made easier or harder.
- **This repo is public.** No real person's name, email or story in it.

## Words

Plain and literal, American English, no em dashes, one fact per line. Say what happened, then what it means ("A boat hit the rocks. 2 more and it's
over."). Each new thing is explained in one line at the top on the first night there really is any (`NEW`, `src/nightwords.js`): one that was dealt with by day waits for a later night.

Copy says what to do, or something the player can use. The owner took these out (30 December 2026):

- **Lines that sound good and say nothing**: "You have time for 3 things today. Each one changes the night." is now "Get ready for tonight. You can do 3 things before dark."
- **Instructions with an unclear "it" or "them"**: say what to shine the light on, and what happens then.
- **Daily lines that can only be true once**: "There's a week of salt on it" came up the day after he'd cleaned it. A line in `DOING` (`src/daywords.js`) has to be true every day.
- **Letters that say what to do**: one told the owner to feed the monster after they'd befriended it. `FOUND_LETTERS` are things the old keeper remembers, so they can turn up at any time.

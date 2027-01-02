---
paths:
  - "src/sea.js"
  - "src/veil.js"
  - "src/fog.js"
  - "src/village.js"
  - "src/glow.js"
  - "src/rowing.js"
  - "src/place.js"
  - "src/view.js"
  - "test/player.js"
  - "test/sea.test.js"
  - "test/turning.test.js"
  - "test/veil.test.js"
  - "test/fog.test.js"
---

# The sea and the light

How boats move, the light, fog on the rocks, and what goes after boats. In arcade mode and in the village.

- **On a tall window the night is wider than what fits** (the owner's choice, 1 January 2027, over the cottage always in the window: gameplay was cramped). `placeFor` puts the lighthouse near the right, and `place.W` is the whole picture, with the cottage past the
  edge. `place.seen` is how much fits and `place.shift` the rest. The night's view goes over to the cottage at bedtime (`restsAt`, `src/view.js`) and the day's goes back for the night. Anything that turns a press or a spot into the other has to add or take away
  `view.cam`, and anything placed by the window's width uses `seen`.
- **Special boats are upgrades the player sends out and leads with the light** (the owner's idea, 28 December 2026, over dynamite that only took rocks
  away, which left hardly any danger). A new kind goes in `SPECIALS` (`src/sea.js`) and `specials` (`src/pictures.js`). One button sends them
  out, one at each press, and shows which is next.
- **A boat that has been led to the dock goes on in** (`isGoingIn`, `src/sea.js`; the owner's point, 31 December 2026: "i get them close to the dock but all of a sudden they're back out to sea"). It saw the light go to the next boat, and turned right around after it: with the light put down a bit
  behind it, 70% of the boats that were 35 from the dock went back out, and now none do. From closer than `HOMEWARD`, and pointed at the dock, only a light right on it takes it back out. One that's closer to the dock than it is still leads it, around a rock for example. It isn't the dock lamp, which brings in a boat that's going anywhere, and around rocks.
  **No boat turns right around by itself for something small**: in the dark they go past each other, and one that has forgotten the light only turns to a rock that's ahead of it. Ignoring every light that's behind a boat, anywhere, made them turn around more. `test/turning.test.js`.
- **The lightship is a harbor, not a place to wait.** Boats that only waited at it still had to be led in, several at once, and more were lost than
  without it. It doesn't work close to the dock, where it brought in one boat after the other.
- **The lightship is out at sea by the time it's dark** (`anchorOut`, `src/sea.js`; the owner's idea, 31 December 2026: "a place that will be somewhat useful and you don't even have to move it"). It sails out in the evening. When it had to be led out like any other boat, it wasn't in place until
  about night 4, and 26, 43 and 59% of runs got home with it (phone upright, sideways, computer), against 25, 43 and 62% without one. How far out it goes decides what it's worth: 26, 38 and 55% close to the dock, and 48, 71 and 78% as far out as it can be. Now it's in between, 27, 52 and 78%,
  so it's worth about what it was (30, 63 and 71%), and leading it farther out is still worth something.
- **A boat that sails in has time before the first rock** (`untilRock`, `src/sea.js`), and doesn't turn to one until it has been there for `NEW` seconds. Half of them used to be on a rock within 4 seconds, whatever anybody did.
- **From night 2, fog covers every rock once it's dark, and the light cuts through it** (`src/veil.js`; the owner's choice, 30 December 2026: "Put fog in the game", after a run with it on the test page). It started with rocks that can't be
  seen in the dark. When they faded away it was "awkward that the rocks disappear out of nowhere", so now the fog can be seen coming in. It closes again a few seconds after the light has moved on, and there's no other way to look (the owner: "my idea was that the light would cut
  through the fog"): for a day a tap parted it and holding the light didn't. There's time to clean the lens on every day before a night with fog (the owner's choice, 30 December 2026, over only from night 7), and then a patch is gone until morning once the light has been on its rock (`clears`). It used to open more of it, for longer, which saved as many boats but could hardly be noticed. Over whole runs it's a fair choice: they get about as far with it as without, and not as far when it's the first thing every day. From night 7 more of it drifts in (`src/fog.js`), which parts in the same way, and that's the only fog that the forecast is about. The icy sea has none.
- **Fog hides the rocks, and nothing else** (the owner's idea, 29 December 2026, over rocks that stay visible and boats that can't see the light in there). It used to be only a picture, and the owner couldn't tell what it was for. So the sea is clear when a
  night starts, and a boat that's about to hit something still says so. Anything new that sits on a rock is drawn over the fog (`drawOnRock`, `src/view.js`).
- **What the fog does to how hard it is** (`npm run odds -- veils`): for a player more like a person, about 19, 28 and 50% of runs get home on a phone upright, sideways and on a computer, against 28, 34 and 66% without it, and 4, 9 and 18% for one who takes no notice of what
  the light shows. First runs, with everything broken, get as far as they did. Shining it ahead before leading a boat on made no difference that wasn't chance.
  A warning lens opens more of it, for longer (`FLEES`). Without that a warning light, which is behind the boats and never shows what's ahead, got about half as many runs home as the clear lens. 8 in 10 boats that hit a rock are being led at the time, mostly with the rock in sight, so the simulated player says little about what seeing more is worth to a person.
  The patches get smaller when there are more rocks, and stay apart (`layVeils`): at one size, seven of them were one cloud over the whole sea, and nobody could tell where a rock was.
- **Whatever moves a boat by itself lets go when there's a monster or pirates near it** (`isHunted`; the owner's point, 28 December 2026). The dock lamp
  used to pull boats back into the bubbles they were being led away from.
- **Pirates only come in far from every boat, and can't take one for 6 seconds** (`PIRATES_ROOM`, `ARRIVING`; the owner's point, 28 December 2026). They came
  in right next to boats, which nobody could save. They wait for room, and come over the horizon as well as from the left.
- **A fishing boat stays where it is until its nets are full** (the owner's choice, 28 December 2026, over a light that comes back calling it away early).
  So it has to be guarded from pirates. No sea monster comes up near it, because it can't get away.
- **Sirens only sing on a rock far from the dock** (`farOut`; the owner's point, 28 December 2026), or their song brings the boats in for you.
- **The keeper doesn't fall asleep** (the owner's choice, 29 December 2026, over one who nodded off until he was pressed). It caught them off guard, and it stopped what they were
  doing instead of adding to it. A new danger is something to deal with out on the water, with the light.
- **Leading boats one at a time has to work better than leading them in a bunch** (the owner's point, 28 December 2026). That's why both boats sink when
  two hit each other: when only one did, the other came back for its sailors, and bunching was as good as before. A player who bunches is `gathers` in
  `test/player.js`. In the dark boats steer clear of each other, so a crash is always the player's doing.
- **There's one light, and no button makes it narrower** (the owner's choice, 30 December 2026, over a Narrow button that was there from night 2). A narrow light leads one boat out of a few, so with a button for it anyone could "upgrade
  your light at will". The one there is (`USUAL`, `src/sea.js`) is much smaller than the wide one was, because leading one boat is what the game is about. A wider light isn't a reward either: with the giant lamp a simulated
  person now loses more boats than without. So the key, which made it wider for 10 seconds, is gone too (the owner's choice, the same day, over a key that makes one boat faster). The icy sea still has the wide one, to melt the ice with.
- **Without oil the light goes out, again and again** (`GUTTERS`, `src/sea.js`; the owner's point, 30 December 2026). It used to get small instead, and that was "almost advantageous": no oil all night lost no more boats than a full tank. Oil
  hardly ever runs out (1 or 2% of the time) unless the tank leaks, so more of it isn't a reward. With a giant lamp it does most nights.
- **A danger gives a warning that can be seen in the dark**, for long enough to act on. The player loses a boat by choosing wrong, never by surprise.

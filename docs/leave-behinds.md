# What keepers leave behind

In the game since 31 December 2026, when the owner said yes to moving them there from the test page (`src/keepsakes.js`, `src/keepsakeart.js`, `src/keepsakepage.js`, `src/knithat.js`). The owner asked for ways to decorate the island that help with replay value, and picked
this one from the ideas (30 December 2026): when a keeper sails home, he picks one of three things to leave for the keepers after him, and it stays for good.

## The rules

- **It only changes how the island looks.** None of it makes a night easier or harder, and a test plays the same night with all of it and without any.
- **He picks one of three, and then he sails home.** "Not now" takes him back to the dock. They're never things that are there already, and one of the three is another way to paint the lighthouse as long as there are any left. There are 12 in all, so fewer than three are offered
  the last two times, and after that he just sails home. The plain bands can't be left, because they're what it starts with.
- **The knit sea monster hat isn't one of the three.** He wears it, he doesn't leave it. It comes from the feat for making friends with the sea monster (`tamed`, `src/feats.js`), and he only has it on when it's picked in the log.
- **What was left is kept outside the run** (`src/saves.js`), as `broken` is, and only once he's on his way: with a page that's closed while he looks at it, he's back at the dock and can pick again. The log keeps which way the
  lighthouse is painted and which hat he has on (`src/log.js`), and `keepsakesIn` puts the two together for a game. A way to paint it that was left can always be picked again there, and so can the bands.
- **The log shows all 12**, in gray until somebody has left them, so that there's something to sail home for again.
- **The icy sea has none of it** (`game.keepsakes` is null there), and the test page keeps nothing.

## Where things go

These are what the owner pointed out in the mocks, and what was found on small windows. Look at an upright phone, one sideways and a computer after moving anything.

- The figurehead is up on the tower, away from the ladder, because it "looks like it should block the ladder". It's below the tip of the tentacle.
- Chalk marks stop before the room in the rock and go on in another row (`marksUntil`, `markSpot`).
- The tiny lighthouse is on a rock at the edge of the water. In the middle of the grass it didn't "look like it belongs where it is". On an upright phone it's a bit higher up, or the oil is over it at night.
- The puffins are far enough apart to be two birds, and their perch is attached to the tower.
- The weathervane goes down with the roof of a ruined cottage (`sagOf`, `src/decay.js`), or it would float over it.
- The painted whale is the one that eats squid (`src/cachalotart.js`; the owner's point, 31 December 2026: "make sure the whale painting decoration actually looks like her"): a big square head, an eye that's too small for it, white lips, scars from suckers and breath that goes forward. When she's drawn another way, the painting has to be too.
- The tentacle gets thinner toward its tip, curls away from the tower and has suckers along one side. As a band with dots it didn't "read as a tentacle".

## The hat and the paint, up close

- The hat is in every picture of his face and of him from behind (`face/knit-*`, `film/knit-*`), knit out of the same clay model as his other one. The owner asked for that: "this makes me want to see
  the knit sea monster hat in the close up lol".
- When he's as small as he is on the island, there's only room for two horns and two big eyes. More than that couldn't be told apart. The horns have a dark edge, or they get lost in front of the lit cottage at sunset.
- The goodbye shows the lighthouse the way it's painted. `film/go0-spiral.webp` and the others like it are only what's different from the bands, and go over them.
- A new way to paint it needs a case in `painted` (`src/keepsakeart.js`) and eight of those pictures. `test/film.test.js` fails without them.

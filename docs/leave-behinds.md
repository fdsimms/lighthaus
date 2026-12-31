# What keepers leave behind

Only on the test page so far (`src/keepsakes.js`, `src/keepsakeart.js`, `src/keepsakepage.js`, `src/knithat.js`). The owner asked for ways to decorate the island that help with replay value, and picked
this one from the ideas (30 December 2026): when a keeper sails home, he picks one of three things to leave for the keepers after him, and it stays for good.

## The rules

- **It only changes how the island looks.** None of it makes a night easier or harder, and a test plays the same night with all of it and without any.
- **He picks one of three, and then he sails home.** "Not now" takes him back to the dock. They're never things that are there already, and one of the three is always another way to paint the lighthouse. There's only one of those at a time, and the plain
  bands can't be left, because they're what it starts with.
- **The knit sea monster hat isn't one of the three.** He wears it, he doesn't leave it. The plan is that it's earned by making friends with the sea monster, once this is in the game.
- **In the game itself `game.keepsakes` is null.** To move this there, keep what was left outside the run, as `broken` is (`src/saves.js`), and give it to every new run. `leaveOrStay` (`src/main.js`)
  only shows the board on the test page.

## Where things go

These are what the owner pointed out in the mocks, and what was found on small windows. Look at an upright phone, one sideways and a computer after moving anything.

- The figurehead is up on the tower, away from the ladder, because it "looks like it should block the ladder". It's below the tip of the tentacle.
- Chalk marks stop before the room in the rock and go on in another row (`marksUntil`, `markSpot`).
- The tiny lighthouse is on a rock at the edge of the water. In the middle of the grass it didn't "look like it belongs where it is". On an upright phone it's a bit higher up, or the oil is over it at night.
- The puffins are far enough apart to be two birds, and their perch is attached to the tower.
- The weathervane goes down with the roof of a ruined cottage (`sagOf`, `src/decay.js`), or it would float over it.
- The tentacle gets thinner toward its tip, curls away from the tower and has suckers along one side. As a band with dots it didn't "read as a tentacle".

## The hat and the paint, up close

- The hat is in every picture of his face and of him from behind (`face/knit-*`, `film/knit-*`), knit out of the same clay model as his other one. The owner asked for that: "this makes me want to see
  the knit sea monster hat in the close up lol".
- When he's as small as he is on the island, there's only room for two horns and two big eyes. More than that couldn't be told apart.
- The goodbye shows the lighthouse the way it's painted. `film/go0-spiral.webp` and the others like it are only what's different from the bands, and go over them.
- A new way to paint it needs a case in `painted` (`src/keepsakeart.js`) and eight of those pictures. `test/film.test.js` fails without them.

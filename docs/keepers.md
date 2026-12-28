# Different keepers

A plan. None of it is in the game yet. (The owner's idea, 28 December 2026: keepers to choose from, as in other roguelikes. The question was how to make
them different while the game has so few mechanics.)

The light is what the player does all night, so each keeper gets a light that works in its own way. The boats, rocks and dangers stay the same.

| Keeper | The light | What changes |
|---|---|---|
| The first one | Boats come to it | The game as it is |
| Pushes | Boats steer away from it | You stand behind a boat instead of in front, and keep two apart by shining between them |
| Leaves lamps | Letting go leaves a small lamp there for a few seconds | You lay a trail and look after another boat meanwhile |
| Strong beam | Seen from much farther, but it has to rest | You choose when, and boats drift in the dark between |

Supplies (`island-day.md`) are a second thing to vary: somebody who starts with less and gets as much from a rescued crew as from a boat.

- Try the one who pushes first: it's the biggest change for the least code. If the same night doesn't feel different with it, the others won't either.
- The one with lamps is the closest to the lightship, which boats already wait at.
- Each is measured with `npm run odds`, and the simulated player has to learn to play it first. It only knows how to lead.
- They'd be found by playing, as upgrades are. A keeper who sails home could make room for the next one, who already has another coat.
- To decide: whether a keeper is picked before a run, or is one of the people who move in.

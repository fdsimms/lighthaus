---
paths:
  - "src/kaiju*.js"
  - "test/kaiju.test.js"
---

# The kaiju

The fight on night 8 of arcade mode, and the battleship.

- **The kaiju comes on night 8 of every run, before anybody else** (`hasKaiju`, `src/forecasts.js`; the owner's idea and choice, 31 December 2026: "put the kaiju fight in the game"). The whole night comes after it, with the ship home last (`goesOn`, `src/sea.js`). If it gets to the lighthouse, the run is over. **The light never has to be on the kaiju**: the guns lock on by
  themselves while the ship is in the ring around it, and once they have, they always fire (the owner's choice, 31 December 2026, over having to shine the light on the kaiju: "maybe we just should have to focus on getting the ship into firing position"). When the ship shoots has to be plain to see: the ring fills in, a frame closes in on the kaiju, and
  it goes red. **It takes six hits and shrugs off the first**: what they do to it adds up,
  and it goes under only once, halfway (the owner's choice, 31 December 2026, over going under after every hit: "you shouldn't be able to do that much visible damage to it after one strike"). For the simulated player, leading the ship away from the tail wins 100, 100 and 95% of the fights in about a minute (phone upright,
  sideways, computer), ignoring the tail 8, 10 and 3%, and never leading the ship none. No oil is used during the fight, and nobody else sails in until it's over.
- **The battleship never stands still** (the owner's choice, 31 December 2026: "making it stop in its tracks makes it feel less dynamic"). Without the light it sails on, around rocks and the kaiju (`cruise`, `src/sea.js`), but it isn't after the kaiju and doesn't see the tail. So the tail comes up where the ship is going, follows it for half of
  the warning, and then stays put, which is the time to turn away. A ship that doesn't sail onto rocks slides along them (`slideBy`): taking its step back instead left it stuck there for a third of the time. Having to steer it around rocks is kept "in our back pockets" (the owner), for when the fight is too easy.
- **The kaiju has to stay a creature of its own** (the owner's point, 31 December 2026): an anglerfish with crab's claws and a lobster's tail, in a shell with coral and a mast on it, and a light on its forehead. The first one stood upright, with a
  lizard's head and a row of plates down its back, which was too close to Godzilla. Don't draw or name anything after a character or a creature from a film, a game or a book.
- **The kaiju goes around on the water like a boat**, in rings that get closer to the lighthouse, and breaks every rock it runs into (both the owner's choice, 31 December 2026). It was nearly twice as big before, and hid the battleship ("this part is impossible, i have no idea where the boat is"). **How close it is can be seen the whole time**
  (`src/kaijuway.js`; the owner's point, 31 December 2026), and for the last ten seconds or so it goes straight in, with a bell, arrows and its music (`kaiju`, `src/tunes.js`) at its fastest. **Nothing on the water may be behind it**: it steers so that nobody is (`wayAround`), the water it pushes aside takes along whoever would be (`washAside`), and a light on its body isn't on the water, so nothing follows it there (`isOnIt`). A simulated player knows where
  everything is, seen or not, so it can't tell when a person can't see something: measure what's covered, as `test/kaiju.test.js` does.

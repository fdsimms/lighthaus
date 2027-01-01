# The clay models

The pictures in `meet/` and `fish/` are made of these: models written out in Python, lit, and turned into pixel art. The game doesn't need any of it. It only loads the finished pictures, so nothing here runs when somebody plays.

## Making a picture again

You need Python 3.12 or newer. In this folder:

```bash
python3 -m venv venv
```

```bash
venv/bin/pip install -r requirements.txt
```

```bash
venv/bin/python make.py cook
```

That draws the cook's five pictures in `out/`, and says for each how it compares with the one in the game. Nothing in the game changes until you copy a picture from `out/` to `meet/`.

- `venv/bin/python make.py` lists every picture, and the commands that make it.
- `venv/bin/python make.py siren-mouths captain` draws only what those belong to.
- `venv/bin/python make.py all` draws everything. That took about 15 minutes on a computer with four cores.

Nothing is left to chance: every random number has a fixed start, so the same code gives the same picture. On 1 January 2027 all 102 were drawn again on Linux, and 98 came out as they are in the game, pixel for pixel. The other four (`balloonist-back`, `balloonist-body`, `balloonist-face` and `puffin-drops-moves`) differ in a few scattered dots that you can't see, about 1 in 400 at most. It hasn't been tried on a Mac, where a few dots can come out differently too. The words on the decoy's coin need the font DejaVu Sans Bold, and without it they look a little different.

`out/` isn't kept in the repo. Besides the pictures it gets bigger ones to look at, which start with `e-`.

## Which file makes what

| File | Makes |
|---|---|
| `make.py` | Runs the others, and compares |
| `toon.py` | What the soft models are made with: shapes that melt into each other, materials, the light, and the sky and the sea around them |
| `people.py` | A head, its hair and its wrinkles, and a gull |
| `boats.py` | Hulls, ropes, sails and lanterns, and small people to put on a deck |
| `ship.py`, `pixel.py`, `sea.py` | The battleship, how it gets its few colors and its lines, and the night, the sea and the smoke. `toon.py` uses the last two as well |
| `ship_bow.py`, `ship_moon.py`, `ship_guns.py` | The battleship's pictures: `ship-*` |
| `sailboat.py` | An ordinary boat from the side and from the front, with five sails: `boat-*` |
| `fisherman.py` | `fish-face`, `fishing-*` |
| `captain.py`, `pirates.py` | The pirates' captain up close, and their ship with him on it |
| `monster.py` | The sea monster, with its eye open and shut |
| `beauty.py`, `siren_face.py`, `siren.py` | The siren: her head, her close-up while she sings, and her on her rock |
| `balloonist.py` | `balloonist-*` |
| `folk.py` | The carpenter, the retired pirate and the cook |
| `singer.py` | The singer |
| `crafts.py` | The dynamite boat, the rescue boat, the decoy, the lightship, the boat with a crate, and the ship home |
| `puffin.py` | The puffins |

## Fishing

The keeper on the dock, the three fish, and the sky and the sea behind them (`fish/`) are in `fishing/`. They're made in Blender, which is installed like any other Python package, and it needs Python 3.13. In `clay/fishing/`:

```bash
python3.13 -m venv venv
```

```bash
venv/bin/pip install -r requirements.txt
```

```bash
venv/bin/python make.py
```

That takes about 4 minutes on a computer with four cores. It draws everything in `clay/fishing/out/`, and compares it with what's in the game. On 1 January 2027 nothing was off by more than 22 dots. It hasn't been tried on a Mac.

| File | Makes |
|---|---|
| `make.py` | Runs the others, picks the colors, and makes the sea monster by day out of its pictures in `meet/` |
| `blend.py` | What they're made with: clay, shapes, the light and the camera |
| `keeper.py` | Him from behind, and the bucket with every mix of fish in it |
| `fish.py` | The mackerel, the puffer and the flounder |
| `sea.py` | The sky, the hills and the water |
| `pixels.py`, `colors.json` | Turns it all into pixel art, and the colors that were picked for it |

## How one is put together

Take `folk.py` as an example.

1. `mat(...)` says what something is made of: its color, how much it shines, and how rough it is.
2. A function such as `cook()` builds somebody out of `Parts`. `P.soft(...)` takes a shape that's written as a distance (`ball`, `ell`, `cap`, `tube`), and `sm(a, b, k)` melts two of them together. Somebody looks toward -y, and z is up.
3. `close(...)` draws the close-up, which is one picture of 520 x 340. Where a face changes, only the part that's different is saved, in a strip. The script prints where in the picture that goes, and the code that shows it has to say the same (`src/meet.js`, `src/meetboats.js` or `src/meetpeople.js`).
4. `card(...)` draws the whole of them out at sea, in three layers, so that they can bob: `-back` is what's behind them, `-body` is them, and `-front` is the water in front.

While you're working on somebody, add `quick` (`venv/bin/python folk.py cook face quick`). That's rougher, a lot faster, and only makes the `e-` picture.

What the owner likes and doesn't is in [docs/intros.md](../docs/intros.md). Read it before changing anybody.

## What isn't here

- The keeper's face, the opening and the goodbye (`face/`, `film/`).
- The whale and the squid (`whale-*` and `squid-*` in `meet/`).
- The campfire (`fire/`). The people at it are cut out of their pictures in `meet/`, so that has to be done again when one of those changes.

The kaiju never had a model. The game draws it itself, in `src/kaijuart.js`.

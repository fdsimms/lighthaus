# The clay models

The pictures in `meet/`, `face/`, `film/`, `fish/` and `fire/` are made of these: models written out in Python or C++, lit, and turned into pixel art. The game doesn't need any of it. It only loads the finished pictures, so nothing here runs when somebody plays.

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

That draws the cook's five pictures in `out/`, and says for each how it compares with the one in the game. Nothing in the game changes until you copy a picture from `out/` to `meet/`, `face/`, `film/` or `fire/`.

The keeper, the whale and the squid are in C++, in [`cpp/`](#the-ones-in-c). They need a compiler as well: `g++` on Linux, or on a Mac what `xcode-select --install` gets.

- `venv/bin/python make.py` lists every picture, and the commands that make it.
- `venv/bin/python make.py siren-mouths captain` draws only what those belong to.
- `venv/bin/python make.py all` draws everything but the fishing. On a computer with four cores the Python ones took about 15 minutes, and the C++ ones about 13.

Nothing is left to chance: every random number has a fixed start, so the same code gives the same picture. On 1 January 2027 all 102 of the Python ones were drawn again on Linux, and 98 came out as they are in the game, pixel for pixel. The other four (`balloonist-back`, `balloonist-body`, `balloonist-face` and `puffin-drops-moves`) differ in a few scattered dots that you can't see, about 1 in 400 at most. All 110 of the C++ ones came out the same, with `g++`. None of it has been tried on a Mac. Its compiler is clang. In eight pictures that were made with that on Linux, up to 1 in 6 dots came out differently, nearly all by a shade that's too close to see. The words on the decoy's coin need the font DejaVu Sans Bold, and without it they look a little different.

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
| `campfire.py` | The campfire in the village: the place, whoever sits there, and them in a rowboat |
| `cpp/` | The keeper, his knit hat, the boats he's in, the lamp, the island, the whale and the squid |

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

## The campfire

`venv/bin/python make.py campfire` draws all 20 pictures in `fire/` in about 10 seconds. On 1 January 2027 they all came out the same, pixel for pixel.

- **Only the bodies, the logs, the stones and the pot are clay of its own.** The heads are cut out of their pictures in `meet/`, and the keeper, his rowboat and the sky come out of `film/`. It reads the ones that are in the game, so when one of those changes, copy it there first and then make these again.
- **Each head is cut along an outline that was drawn by hand** (`OUTLINE`). Somebody with a new head needs a new one.
- **The singer is drawn too**, for when she's at the fire. She isn't in `fire/` yet, so `make.py` doesn't compare her.

## How one is put together

Take `folk.py` as an example.

1. `mat(...)` says what something is made of: its color, how much it shines, and how rough it is.
2. A function such as `cook()` builds somebody out of `Parts`. `P.soft(...)` takes a shape that's written as a distance (`ball`, `ell`, `cap`, `tube`), and `sm(a, b, k)` melts two of them together. Somebody looks toward -y, and z is up.
3. `close(...)` draws the close-up, which is one picture of 520 x 340. Where a face changes, only the part that's different is saved, in a strip. The script prints where in the picture that goes, and the code that shows it has to say the same (`src/meet.js`, `src/meetboats.js` or `src/meetpeople.js`).
4. `card(...)` draws the whole of them out at sea, in three layers, so that they can bob: `-back` is what's behind them, `-body` is them, and `-front` is the water in front.

While you're working on somebody, add `quick` (`venv/bin/python folk.py cook face quick`). That's rougher, a lot faster, and only makes the `e-` picture.

## The ones in C++

For these a ray goes out for every pixel, and Python is too slow for that. In each of them somebody looks toward +z, and y is up.

| File | What it is |
|---|---|
| `base.h`, `sky.h` | What they're drawn with: shapes, light, shadows, the sea, and the sky at sunset, at night and at dawn |
| `man.h`, `hat.h` | The keeper, and the knit hat that he can wear |
| `keeper.cpp` | Him up close |
| `boat.cpp` | Him from behind, in his rowboat and at the railing of the ship that takes him home |
| `lamp.cpp` | The lamp in the lighthouse, and his hand with a match |
| `isle.cpp` | The island with the lighthouse, as a ruin or repaired, and painted in five ways |
| `whale.cpp` | The whale, with the squid's arm in her mouth |
| `squid.cpp` | The pack of squid. It was made first, so it has its own shapes and light |
| `shots.py` | Every picture that they're drawn in: where the camera is, and what his face does. It builds the programs by itself |
| `colors.py` | Turns light into a few colors |
| `film.py`, `whale.py`, `squid.py` | Put the finished pictures together |
| `squid-sea.webp` | The night behind the squid. It's the one that the siren was in on 31 December 2026, without her |

- **To look at one while you work on it**, draw it alone: `venv/bin/python cpp/shots.py fd3` makes `out/cpp/e-fd3.png`. Then `venv/bin/python make.py goodbye` makes its pictures. Only what's older than its program is drawn again.
- **A coat and the lighthouse's paint can be dyed in the game** (`src/dye.js`). So those are drawn twice, the second time in white, and how light each color is goes in `src/filmparts.js`.
- **`src/filmparts.js` belongs to the pictures in `film/` and `face/`.** A new one is made in `out/` with them. When `make.py` says that it has changed, copy both, or a part of a picture lands in the wrong place.
- **The whale is in front of the sea monster's night** (`meet/monster-back.webp`), so her card changes when that does.
- **`film/night-top.webp` is cut out of `film/night.webp`** in the shape of the one in the game. So when the camera in `night` moves, it needs another shape.

What the owner likes and doesn't is in [docs/intros.md](../docs/intros.md). Read it before changing anybody.

## What isn't here

The kaiju never had a model. The game draws it itself, in `src/kaijuart.js`.

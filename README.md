# lighthaus

Tiny Lighthouse, a small pixel art game for a phone or a computer. You keep the light: hold on the water to shine it there, and boats sail toward
it. Lead them past the rocks to the dock before the oil runs out. Three wrecks and it's over.

It's plain HTML, CSS and JavaScript, with nothing to install and nothing to build.

## Play it

```bash
npm start
```

Then open http://localhost:5173. (It uses the Python that comes with Xcode's command line tools. Any other way of serving the folder works too, but
opening `index.html` by itself doesn't: browsers don't load a page's modules from a file.)

Hold the mouse or a finger on the water to shine the light. The arrow keys and Space do the same. 1, 2 and 3 use the oil, the rope and the key, and P
or Esc pauses.

## Change it

```bash
npm test         # the rules, and whether each night can be won
npm run odds     # how many boats a simulated player loses, night by night
```

| File | What's in it |
|---|---|
| `src/sea.js` | The rules: the light, the boats, the rocks, the sea monsters, how each night gets harder |
| `src/view.js` | Draws everything that moves |
| `src/scenery.js` | Draws the sky, the water, the land and the lighthouse, once for each size of window |
| `src/pictures.js` | The boats, the monster, the keeper and the buttons, as rows of letters |
| `src/main.js` | Touch, mouse and keys, what the game says, and the clock |
| `src/sound.js` | Every sound |
| `test/player.js` | The simulated player |

The lettering is [Jersey 15](https://github.com/scfried/soft-type-jersey), under the license in `fonts/LICENSE`.

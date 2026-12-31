// What the puffins (puffins.js) say and sound like at night. main.js puts it with the rest of `tell`, and only on the test page so far.

/** `first` is true the first time that it's asked about something. */
export const puffinTell = ({ say, sounds, first }) => ({
  puffinsOut: () => {},
  puffinsThere() {
    sounds.puffins();
    // They never say what it is. It can come out of the water, over the horizon or onto a rock.
    if (first("puffins")) say("The puffins circle where danger is about to come.\nKeep your boats away from there.");
  },
});

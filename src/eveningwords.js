// What's said at the fire on each of the five evenings in the village (village.js), what there is to choose, and who is sent. evening.js shows it. A line goes to whoever says it, and one that isn't there says
// nothing, so each of these works with anybody missing. Nobody ever says what somebody is good at, and nobody who's missing is ever called dead (docs/village.md). The owner has read the lines and likes them as they
// are (1 January 2027), and nobody explains how to play: what the light does is something that happens, or that somebody went through (the owner, the same day; docs/village.md).
import { PEOPLE } from "./people.js";
import { canSend, POT, SIGNS } from "./village.js";

export const VOICES = {
  cook: { name: "The cook", color: "#ff9a86" },
  carpenter: { name: "The carpenter", color: "#a9d98a" },
  pirate: { name: "The pirate", color: "#c9a4f0" },
};
/** Where the window looks for somebody who talks at the fire, and where the keeper sits down next to them. */
const LOOKS = { cook: "left", carpenter: "left", pirate: "right" }, NEXT_TO = { cook: 150, carpenter: 96, pirate: 300 };
/** In the middle of a sentence. */
const the = (who) => PEOPLE[who].name.replace("The", "the"), he = (who) => PEOPLE[who].he, him = (who) => (he(who) === "He" ? "him" : "her"), his = (who) => (he(who) === "He" ? "his" : "her");
/** What of theirs was on the beach. */
const LEFT = { hat: "hat", oar: "oar", boot: "left boot" };

// ===== The evenings =====
/** Alone, before anybody has come. */
async function alone(s) {
  s.shot("dusk");
  await s.pick([["go", "Go to the campfire"]]);
  await s.cut(() => { s.shot("wide"); s.fire(0.9); });
  await s.told("It's your first night as the keeper.\nYou'll light the lamp after dinner.");
  await s.told("You made a fire.\nYou have one bowl, one spoon and some crackers.");
  await s.told("It's quiet.");
  await s.pick([["poke", "Poke the fire"], ["sit", "Just sit there"]]);
  s.fire(0.4);
  s.shot("sea");
  await s.wait(1);
  await s.told("There's a light out there.");
  await s.told("It's a house. It's a house, on a boat.\nSomebody is frying onions.");
  // So it's clear that boats come to a light before it matters, and nobody has to say so. The keeper knows what a lighthouse is for: he's only late with it.
  s.shot("sea", "near");
  await s.wait(2);
  await s.told("It's coming straight toward your fire.\nThey must think it's the lighthouse.");
  await s.told("There are a lot of rocks on the way here.");
  await s.pick([["lamp", "Go and light the lamp"]]);
  await s.cut(() => { s.shot("tower"); s.fire(0); });
  await s.told("You run all the way up.");
  return [];
}

/**
 * The same night, before anybody goes to bed: whoever has just got here sits down at the fire. Without it the keeper went to sleep and left them at the dock (the owner's point, 1 January 2027).
 * `came` is who, `washed` whether the cook lost his boat, and `lost` whoever went out and isn't back.
 */
export const welcomeOf = (came, { washed = false, lost = [] } = {}) => async (s) => {
  const [who] = came, them = came.length > 1 ? "them" : him(who);
  s.shot("wide", LOOKS[who] ?? "all");
  s.fire(0.7);
  if (lost.length) {
    await s.told(`You find a blanket for ${them}, and sit down next to ${them}.`);
    if (VOICES[who]) s.shot("face", who), await s.say(who, "There was somebody in a rowboat.");
    s.shot("sea", "none");
    return s.told("You look at the water until the fire is almost out.");
  }
  if (came.length === 1 && WELCOMES[who]) return WELCOMES[who](s, washed);
  await s.told(`${[PEOPLE[who].name, ...came.slice(1).map(the)].join(" and ")} ${came.length > 1 ? "sit" : "sits"} down at the fire.${s.here.some((one) => !came.includes(one)) ? "\nEverybody moves over." : ""}`);
  return s.told("There aren't enough blankets. Nobody minds.");
};
const WELCOMES = {
  async cook(s, washed) {
    await s.told(washed ? "You run down to the beach, and help him up.\nYour fire is still burning." : "You run down to the dock, and help him out of the boat.\nYour fire is still burning.");
    s.shot("face", "cook");
    await s.say("cook", washed ? "I lost the onions." : "I saved the onions.");
    s.shot("wide", "left");
    await s.told("You give him half of your crackers.");
    s.shot("face", "cook");
    await s.say("cook", "What's this?");
    const a = await s.pick([["dinner", "\"Dinner.\""], ["crackers", "\"Crackers.\""]]);
    await s.say("cook", a === "dinner" ? "No, it isn't." : "I can see that it's crackers.");
    s.shot("wide");
    s.fire(0.35);
    await s.told("He eats all of them.");
    await s.say("cook", "Tomorrow I'll cook.");
    await s.told("There's only one bed.\nYou tell him that you like the floor.");
  },
  async carpenter(s) {
    await s.told("You help her up from the dock, and put your blanket around her.");
    s.shot("face", "carpenter2");
    await s.say("carpenter", "That was my porch.");
    s.shot("wide", "left");
    if (s.has("cook")) await s.say("cook", "Sit down. There's soup."), await s.told("She has two bowls of it, and then the rest.");
    else await s.told("You find her some crackers.");
    s.fire(0.35);
    s.shot("face", "carpenter");
    await s.say("carpenter", "It was a good porch.");
    s.shot("wide");
    await s.told("She falls asleep sitting up.");
  },
  async pirate(s) {
    await s.told("She comes up from the dock by herself. She has brought her barrel.");
    s.shot("face", "pirate");
    await s.say("pirate", "I can be gone in the morning.");
    s.shot("wide");
    if (s.has("cook")) {
      await s.say("cook", "There's breakfast in the morning.");
      s.shot("face", "pirate2");
      await s.say("pirate", "After breakfast, then.");
    }
    else if (s.has("carpenter")) await s.say("carpenter", "That's a good barrel.");
    else await s.told("You put more wood on the fire.");
    s.shot("wide");
    s.fire(0.35);
    await s.told("When it's time for bed, she picks the spot next to the door.");
  },
};

/** With the cook, who is the only one to send. What the lantern is for comes up here. */
async function second(s, game) {
  await arrive(s, game);
  await s.told("The cook has found your bowl, and filled it.");
  s.shot("face", "cook");
  await s.say("cook", "I left my ladle somewhere between there and here. I've been stirring with a shoe.");
  s.shot("wide", "left");
  const a = await s.pick([["good", "\"It's good.\""], ["shoe", "\"Whose shoe?\""]]);
  s.shot("face", "cook");
  if (a === "good") await s.say("cook", "It's onions. Anybody can do onions.");
  else await s.say("cook", "Mine! What do you take me for?"), await s.told("He's wearing both of his shoes.");
  await seen(s, game);
  return sends(s, game);
}

/** The first time there's a choice, when there are two. */
async function third(s, game) {
  await arrive(s, game);
  if (s.has("cook", "carpenter")) {
    s.shot("face", "carpenter");
    await s.say("carpenter", "This leans.");
    await s.told("She means the log that everybody is sitting on.");
    s.shot("face", "cook");
    await s.say("cook", "It's a log.");
    s.shot("wide", "left");
    await s.say("carpenter", "It leans.");
    await s.told("She puts a flat stone under it. Everybody slides a little to the left.");
  } else if (s.has("carpenter")) {
    s.shot("face", "carpenter");
    await s.say("carpenter", "I don't cook. I can make you a bowl.");
  } else if (s.has("cook")) {
    s.shot("face", "cook");
    await s.say("cook", "I made enough for three. I don't know why I do that.");
  }
  await seen(s, game);
  return sends(s, game);
}

/** The long one. The owner played it as a mock, and this is that one with the people who are here. */
async function fourth(s, game) {
  await arrive(s, game);
  if (s.has("cook")) {
    if (s.has("pirate")) s.shot("face", "pirate"), await s.say("pirate", "This tastes like a boot.");
    else if (s.has("carpenter")) s.shot("face", "carpenter"), await s.say("carpenter", "This tastes like a boot.");
    s.shot("face", "cook");
    await s.say("cook", s.here.length > 1 ? "It's one boot. It's for flavor." : "I put a boot in it. It's for flavor.");
    if (s.has("carpenter", "pirate")) {
      s.shot("wide", "left");
      await s.say("carpenter", "Whose boot?");
      s.shot("face", "pirate");
      await s.told("The pirate looks at her feet, and counts.");
      await s.say("pirate", "Not mine.");
    }
  }
  const gone = game.village.missing[0]?.who;
  s.shot("wide");
  if (s.here.length || gone) {
    const where = await s.pick([...s.here.map((who) => [who, `Sit next to ${the(who)}`]), ...(gone ? [["seat", `Sit where ${the(gone)} sat`]] : [])]);
    await (where === "seat" ? emptySeat(s, game, gone) : NEAR[where](s, game));
  }
  const more = Object.entries(MORE).filter(([, { who }]) => s.has(...who));
  if (more.length) {
    s.shot("wide");
    await MORE[await s.pick(more.map(([id, { ask }]) => [id, ask]))].plays(s);
  }
  await seen(s, game);
  return sends(s, game);
}

/** Everybody, and two people out there. */
async function fifth(s, game) {
  await arrive(s, game);
  if (game.village.pot && s.has("cook")) {
    s.shot("face", "cook2");
    await s.told("The cook has his big pot back. It's so big that he has to stir it standing up.");
    await s.say("cook", "Who wants more? Somebody has to want more.");
  } else if (s.has("cook")) {
    s.shot("face", "cook");
    await s.say("cook", "I don't mind about the pot.");
    s.shot("wide", "left");
    await s.told("He looks at the small one for a while.");
  }
  if (s.has("carpenter", "pirate")) {
    s.shot("face", "carpenter2");
    await s.say("carpenter", "I made a chair for the next one.");
    s.shot("wide", "right");
    await s.say("pirate", "What next one?");
    s.shot("face", "carpenter");
    await s.say("carpenter", "There's always a next one.");
  }
  await seen(s, game);
  return sends(s, game);
}

/** The evening after the last night. Nobody has to go anywhere. */
async function last(s, game) {
  await arrive(s, game);
  s.shot("sea");
  s.fire(0.4);
  await s.wait(1);
  await s.told("There's nobody out there tonight.");
  s.shot("wide");
  s.fire(0.9);
  if (!s.here.length) await s.told("You have one bowl, one spoon and some crackers.");
  if (s.has("cook")) s.shot("face", "cook"), await s.say("cook", "Then there's time for seconds.");
  if (s.has("carpenter")) s.shot("face", "carpenter2"), await s.say("carpenter", "I could fix that door.");
  if (s.has("pirate")) s.shot("face", "pirate"), await s.say("pirate", "I'd like to sit here for a bit.");
  s.shot("wide");
  for (const { who } of game.village.missing) await s.told(`Nobody sits where ${the(who)} sat.`);
  await s.told("The fire burns for a long time.");
  return [];
}
const EVENINGS = [alone, second, third, fourth, fifth, last];
/** What `play` (evening.js) shows before the night that's coming. It answers who is sent. */
export const eveningOf = (game) => (s) => EVENINGS[Math.min(game.night, EVENINGS.length) - 1](s, game);

// ===== Pieces of them =====
/** He comes down to the fire. Somebody who came back is the first to be talked about, and then somebody who didn't. */
async function arrive(s, game) {
  const { missing, trips, day } = game.village, went = trips.filter(({ night }) => night === game.night - 1), lost = missing.find(({ since }) => since === game.night - 1);
  s.shot("dusk");
  await s.pick([["go", "Go to the campfire"]]);
  await s.cut(() => { s.shot("wide"); s.fire(0.9); });
  if (!s.here.length) return s.told("You make the fire yourself. Nobody else is here to do it.");
  for (const who of day?.back ?? []) if (BACK[who] && game.village.returned === who) await BACK[who](s);
  if (lost) await isMissed(s, lost.who);
  else if (went.length && s.here.length > 1 && s.has(went[0].who)) await s.told("They've started without you.");
}
const BACK = {
  async cook(s) {
    await s.told("The cook has a blanket around him. He holds on to it with both hands.");
    s.shot("face", "cook");
    await s.say("cook", "I was in a net. With a lot of fish. Nice people, the ones who pulled it up. Terrible soup.");
  },
  async carpenter(s) {
    await s.told("The carpenter has a blanket around her, and she's whittling.");
    s.shot("face", "carpenter");
    await s.say("carpenter", "I built a raft. It sank. So I built another one.");
  },
  async pirate(s) {
    await s.told("The pirate has a blanket around her, and a better hat.");
    s.shot("face", "pirate");
    await s.say("pirate", "Don't ask.");
  },
};
async function isMissed(s, who) {
  if (who !== "cook" && s.has("cook")) {
    s.shot("wide", "left");
    await s.told(`The cook fills a bowl for everybody, and then one more.\nHe puts it down where ${the(who)} sat.`);
    s.shot("face", "cook2");
    await s.say("cook", "It'll keep.");
    return;
  }
  if (who === "cook") await s.told("There's no soup. Somebody has put the crackers out.");
  if (s.has("carpenter")) {
    s.shot("face", "carpenter");
    await s.say("carpenter", who === "pirate" ? "She left her other boot by the door." : "I swept his kitchen today.");
    if (who === "cook") await s.say("carpenter", "It was clean already.");
  } else if (s.has("pirate")) s.shot("face", "pirate2"), await s.say("pirate", "I've known people to turn up after weeks."), await s.told("She doesn't say how many.");
}
async function emptySeat(s, game, who) {
  s.shot("wide", LOOKS[who]);
  await s.told(game.village.left.includes(who) ? `${he(who) === "He" ? "His" : "Her"} ${LEFT[SIGNS[who]]} is still here.\nYou move it over, and you sit down.` : "Nobody has sat here since.\nYou sit down.");
  s.sit(NEXT_TO[who]);
  s.shot("wide");
  if (s.here.length > 1) await s.told("Everybody stops talking.");
  if (!s.has("cook")) return s.told("It's the warmest place there is, and nobody told you.");
  s.shot("face", "cook");
  await s.say("cook", "That's...");
  s.shot("wide", "left");
  await s.say("cook", "No. Sit. That one's always the warmest.");
  await s.told("He fills a bowl and gives it to you. There's another one next to the pot, and it's full already.");
  s.shot("face", "cook2");
  await s.say("cook", `I don't know how to make it for ${["nobody", "one", "two", "three"][s.here.length]}.`);
}
const NEAR = {
  async carpenter(s, game) {
    s.sit(NEXT_TO.carpenter);
    s.shot("wide");
    await s.told("You sit down next to the carpenter.\nShe's whittling something.");
    s.shot("face", "carpenter2");
    await s.say("carpenter", "It's a duck.");
    s.shot("wide", "left");
    await s.say("carpenter", "It was going to be a seagull. It didn't want to be.");
    await s.say("carpenter", "I fixed the cook's door today. It always stuck. He complained about it every morning.");
    const a = await s.pick([["like", s.has("cook") ? "\"Did he like it?\"" : "\"He'll like that.\""], ["no", "Say nothing"]]);
    s.shot("wide", "left");
    if (a === "no") await s.told("She goes on whittling. Most of the duck is on the ground by now.");
    else await s.say("carpenter", s.has("cook") ? "He says that it was better before." : "He'll say that it was better before.");
    s.shot("face", "carpenter");
    await s.say("carpenter", "Here. You hold it for a while.");
    game.village.duck = true;
    await s.told("You have a duck.");
  },
  async pirate(s) {
    s.sit(NEXT_TO.pirate);
    s.shot("wide");
    await s.told("You sit down next to the pirate.\nShe moves her boots, so that you can't.");
    s.shot("face", "pirate");
    await s.say("pirate", "I'm not good company tonight.");
    s.shot("face", "pirate2");
    await s.say("pirate", "Nights like this, we'd sit out there with the lamps off. We could hear people on the shore having dinner.");
    s.shot("wide", "right");
    await s.say("pirate", "I used to wonder what they were having.");
    const a = await s.pick([["soup", s.has("cook") ? "Give her your bowl" : "Give her your crackers"], ["miss", "\"Do you miss it?\""]]);
    s.shot("face", "pirate");
    if (a === "miss") return await s.say("pirate", "I miss the hats."), s.say("pirate", "Some of the people in the hats.");
    await s.told(s.has("cook") ? "She looks at it for a long time. Then she eats all of it." : "She looks at them for a long time. Then she eats all of them.");
    await s.say("pirate", "It's better from the shore.");
  },
  async cook(s) {
    s.sit(NEXT_TO.cook);
    s.shot("wide");
    await s.told("You sit down next to the cook.\nHe gives you the spoon, and you're stirring.");
    s.shot("face", "cook");
    await s.say("cook", "I had a place once. Nine tables. By the harbor.");
    await s.say("cook", "Nobody ever came back to say that it was good. So I thought that it wasn't.");
    const a = await s.pick([["good", "\"It's good.\""], ["boats", "\"Maybe they were sailors.\""]]);
    s.shot("face", "cook2");
    if (a === "good") await s.told("He doesn't say anything. He puts more in your bowl.");
    else await s.say("cook", "They were sailors."), await s.told("He thinks about that for a while."), await s.say("cook", "Huh.");
  },
};
/** `who` has to be there for it. */
const MORE = {
  boot: {
    who: ["cook", "pirate"], ask: "\"Whose boot was it?\"",
    async plays(s) {
      s.shot("face", "cook2");
      await s.say("cook", "Nobody's. I found it on the beach this morning.");
      s.shot("face", "pirate");
      await s.say("pirate", "You found it.");
      s.shot("wide", "left");
      await s.say("cook", "It was clean!");
      s.shot("face", "pirate2");
      await s.say("pirate", "What size?");
      s.shot("wide");
      await s.told("Nobody is eating anymore.");
      s.shot("face", "cook");
      await s.say("cook", "I'll take it out.");
    },
  },
  poke: {
    who: [], ask: "Poke the fire",
    async plays(s) {
      s.shot("wide", "fire");
      await s.told("You poke the fire. A lot of sparks go up.");
      s.shot("wide", "left");
      await s.say("cook", "Not on the hat!");
      if (s.has("carpenter")) s.shot("face", "carpenter"), await s.say("carpenter", "It needs a longer stick.");
      if (s.has("carpenter", "pirate")) s.shot("wide", "right"), await s.say("pirate", "It needs fewer people with sticks.");
    },
  },
  listen: {
    who: ["carpenter", "pirate"], ask: "Just listen",
    async plays(s) {
      s.shot("wide", "right");
      await s.say("pirate", "What would you do with a ship? If you had one.");
      s.shot("wide", "left");
      await s.say("cook", "I'd fix up the kitchen.");
      await s.say("carpenter", "I'd sink it. I wouldn't mean to.");
      s.shot("face", "pirate");
      await s.say("pirate", "I'd sell it.");
      await s.told("She looks surprised that she said so.");
    },
  },
};

// ===== What's out there =====
/** Somebody sees it. What it is has to be said, because it's what the night is about. */
async function seen(s, game) {
  const { night, village: { targets } } = game, [target] = targets, two = targets.length > 1, spots = () => s.shot("sea", two ? "two" : "all"), first = s.here.at(-1);
  s.shot("wide");
  s.fire(0.35);
  if (!target) return;
  if (first) {
    await s.told(`${PEOPLE[first].name} has stopped listening. ${he(first)}'s looking at the water.`);
    s.shot("face", first);
    await s.say(first, target === POT ? "There's something out there." : two ? "There are two of them." : "There's a light out there.");
  }
  spots();
  await s.wait(1.2);
  if (target === POT) {
    await s.told("It's far out, and it's shining. It isn't a lamp.\nIt's a wreck, and something made of brass.");
    if (!s.has("cook")) return s.told("It's the cook's big pot. He talked about that pot every day.");
    s.shot("face", "cook2");
    await s.say("cook", "That's my pot.");
    s.shot("wide", "left");
    await s.say("carpenter", "You have a pot.");
    await s.say("cook", "That's a small pot. That one is the big pot. You could make soup for forty people in it.");
    if (s.has("carpenter")) {
      await s.say("carpenter", "We aren't forty people.");
      s.shot("face", "cook");
      await s.say("cook", "Not yet.");
    }
    s.shot("face", "pirate2");
    await s.say("pirate", "There are bubbles out there. I've seen what makes bubbles like that.");
    s.shot("wide");
    return s.say("cook", "It's only a pot. Nobody has to go.");
  }
  if (two) {
    await s.told("There are two small lights, a long way apart.\nThey're both close to the water.");
    if (s.has("pirate")) s.shot("face", "pirate2"), await s.say("pirate", "And that's the Margaret."), await s.say("pirate", "I sailed on her for six years. They aren't looking for anybody. But they'll find them.");
    s.shot("wide", "left");
    return s.say("carpenter", "They won't both last until the other one's in.");
  }
  await s.told("It's small, and it's close to the water.");
  await s.say("carpenter", "That's no boat. It's too low.");
  if (night === 2) {
    await s.say("cook", "That's somebody in the water. With a lamp, and some of a porch.");
    return s.told("Ships go by all night. None of them will see that.");
  }
  await s.told(target === "carpenter" ? "It's somebody on a piece of a porch. She's still out there." : target === "pirate" ? "It's somebody on a barrel. She isn't holding on to it. She's sitting on it." : "It's somebody in the water, with a lamp.");
  if (night === 3) await s.told("Behind her there's a ship, with all of its lamps off.");
}

// ===== Who goes =====
/** There's one light, and up to two people to get. Nobody has to go. */
async function sends(s, game) {
  const { village: { targets } } = game, pot = targets[0] === POT, two = targets.length > 1, them = two || pot ? "them" : him(targets[0]), sent = [];
  s.shot("wide");
  if (!canSend(game)) {
    if (!pot) await s.told(`There's nobody to send.\nBut boats go by all night, and one of them could have room for ${two ? "two" : "one"} more.`);
    return toTheTower(s, game, sent);
  }
  if (!pot) await s.say(s.has("carpenter") ? "carpenter" : s.here[0], `Somebody has to row out and get ${them}.`);
  s.shot("lamp");
  await s.told(two ? "You light the lanterns for the rowboats." : "You light the lantern for the rowboat.");
  if (game.night === 2 && s.has("cook")) {
    s.shot("face", "cook");
    await s.say("cook", "Good. From up there, you'd never find that little boat in the dark.");
    await s.say("cook", game.village.washed ? "I couldn't see a thing out there. I'd have gone anywhere that had a light." : "I couldn't see a thing out there. I just went where your light went.");
  }
  s.shot("wide");
  await s.told(s.here.length > 1 ? (two ? "There are two boats, and one lighthouse.\nNow they're all looking at you." : "There's one boat, and room for one to row it.\nNow they're all looking at you.") : `${PEOPLE[s.here[0]].name} is looking at you.`);
  for (let i = 0; i < targets.length && s.here.length > sent.length; i++) {
    const can = s.here.filter((who) => !sent.includes(who) && !s.refused?.includes(who));
    if (!can.length) break;
    let who = await s.pick([...can.map((one) => [one, `Send ${the(one)}${i ? " too" : ""}`]), ["keep", i ? `Only send ${the(sent[0])}` : "Don't send anybody"]]);
    if (who !== "keep") who = await TAKES[who](s, game, sent);
    if (who === "keep" && !sent.length && i === 0 && !pot && !s.asked && s.has("carpenter") && s.here.length > 1) who = await asksAgain(s, game);
    if (who === "keep") break;
    sent.push(who);
  }
  if (!sent.length) await nobody(s, game, pot);
  for (const who of sent) await goodbye(s, game, who, who !== sent[0]);
  return toTheTower(s, game, sent);
}
/** Somebody who would go anyway. Only once. */
async function asksAgain(s, game) {
  s.asked = true;
  s.shot("lamp");
  await s.told("You put the lantern down next to you.");
  s.shot("wide");
  await s.told("Nobody says anything. The fire needs wood, and nobody gets up.");
  s.shot("sea", game.village.targets.length > 1 ? "two" : "all");
  await s.told("The light is still out there.");
  s.shot("face", "carpenter");
  await s.say("carpenter", "I could still make it.");
  return s.pick([["carpenter", "Let her go"], ["keep", "Don't send anybody"]]);
}
async function nobody(s, game, pot) {
  s.shot("sea", game.village.targets.length > 1 ? "two" : "all");
  await s.told(pot ? "You all look at it for a while." : "It goes behind a wave, and comes back.\nIt goes behind another one.");
  s.shot("wide");
  if (pot) return s.say("cook", "It had a dent in it anyway.");
  await s.say("cook", "The soup's getting cold.");
  await s.told(s.here.length > 1 ? "One after the other, they go to bed. Nobody says good night." : `${he(s.here[0])} goes to bed. ${he(s.here[0])} doesn't say good night.`);
}
const wentLast = ({ village, night }, who) => village.trips.some((trip) => trip.who === who && trip.night === night - 1);
/** Each of them takes the lantern in their own way. Answers who goes, which isn't always who was asked. */
const TAKES = {
  async carpenter(s, game) {
    s.shot("face", "carpenter2");
    await s.told("She has the lantern before you've let go of it.");
    if (!wentLast(game, "carpenter") || !s.has("cook")) return "carpenter";
    s.shot("face", "cook");
    await s.say("cook", "That's twice in a row.");
    s.shot("face", "carpenter");
    await s.say("carpenter", "I heard you the first time.");
    return "carpenter";
  },
  async cook(s, game, sent) {
    const holds = ["carpenter", "pirate"].find((who) => s.has(who) && !sent.includes(who)), pot = game.village.targets[0] === POT;
    s.shot("face", "cook");
    if (pot) {
      await s.told("He has his hat on already.");
      await s.say("cook", "I know how to carry it. You have to hug it.");
    } else {
      await s.say("cook", "Me?");
      await s.told("He looks at the lantern. He looks at the soup.");
      s.shot("face", "cook2");
      await s.say("cook", wentLast(game, "cook") ? "I only just got dry." : "I'm not fast. You know that I'm not fast.");
    }
    s.shot("wide");
    if (!holds) return await s.told("He puts a lid on the pot, and his hat on the lid. Then he takes the hat back."), "cook";
    await s.told(`He gives the spoon to ${the(holds)}, who holds it like a fish.`);
    await s.say("cook", "Stir it. Don't help it.");
    return "cook";
  },
  async pirate(s, game, sent) {
    const other = ["carpenter", "cook"].find((who) => s.has(who) && !sent.includes(who));
    s.shot("face", "pirate");
    if (game.village.targets[0] === POT) return await s.say("pirate", "For a pot."), await s.told("She waits for somebody to say that it's a joke."), await s.say("pirate", "I've done worse for less."), "pirate";
    await s.say("pirate", "No.");
    await s.say("pirate", "Ask me for something else. I'll go out for anything else.");
    const a = await s.pick([["ask", "\"They'd listen to you.\""], ["let", other ? "\"Somebody else can go.\"" : "\"Then stay here.\""]]);
    if (a === "let") {
      (s.refused ??= []).push("pirate");
      s.shot("wide");
      if (!other) return await s.told("She nods. She doesn't look at the water."), "keep";
      await s.told("You're still holding the lantern. Before you can think about it, somebody takes it out of your hand.");
      s.shot("face", other === "cook" ? "cook" : "carpenter2");
      await s.say(other, other === "cook" ? "Keep the soup warm." : "Ten minutes.");
      s.shot("face", "pirate2");
      await s.told("The pirate doesn't look at anybody.");
      return other;
    }
    s.shot("face", "pirate2");
    await s.say("pirate", "They would. That's what I'm afraid of.");
    s.shot("wide", "right");
    await s.told("She sits there a little longer. Then she does up her boots.");
    return "pirate";
  },
};
const BYES = {
  carpenter: (game) => [game.village.duck ? "Keep the duck dry." : "Leave my chair where it is.", "If this one sinks, I didn't build it."],
  cook: (game) => [game.village.targets[0] === POT ? "There's a bowl for you. Don't wait for me." : "There's a bowl for you, and one for whoever that is out there.", "And don't touch the onions!"],
  pirate: () => ["Don't wait up.", "Wait up!"],
};
/** Down at the dock. The second time in one evening it's shorter. */
async function goodbye(s, game, who, short) {
  const [close, far] = BYES[who](game);
  await s.cut(() => { s.shot("dock", who); s.fire(0.08); });
  if (!short) await s.told(`You walk down to the dock with ${him(who)}.`);
  await s.say(who, close);
  await s.pick([["push", "Push the boat off"]]);
  s.row();
  await s.wait(short ? 2 : 3);
  await s.say(who, far);
  if (!short) await s.told("You stand there until you can't make out a face anymore.");
}
async function toTheTower(s, game, sent) {
  await s.cut(() => { s.shot("tower"); s.fire(0); });
  await s.told(`You climb up to the light.${sent.length ? `\nFar below, ${sent.length > 1 ? "two lanterns are" : "a lantern is"} waiting at the dock.` : ""}`);
  return sent;
}

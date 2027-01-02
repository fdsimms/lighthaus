# The village

**This is what Play starts, and the game from before it is arcade mode** (the owner's choices, 2 January 2027: "i'm all in on the village", and "can you leave the current version of the game as like "arcade mode" or something?"). So far it's the five nights at the end of this page, and the rest is a plan. Arcade mode keeps its supplies, runs, upgrades and intros, and nothing goes from one to the other: who lives on the island, the log and its feats, coats and paint are arcade mode's alone.

The village is kept in the evening, right before the night, in the morning and after everything that's done by day (`villageOf`, `src/village.js`). A night that's left starts over with the same people out there, but somebody who was sent and is lost stays lost (`loseFrom`). The opening isn't shown before it, because he lights the lamp in it, and here he's late with that.

It started with the owner asking whether supplies are fun, and wanting the game to be "slightly less arcadey and more like a beloved indie game" (31 December 2026).

## The idea

You start out alone, with a light. You rescue people and they move onto the island, until it's a village. The people you live with are also the only ones you can send out at night, and
your light is all that protects them. Some of them don't come back.

## What the owner has said

Everything else on this page is a proposal, and can be changed without asking.

- **You start alone, and everybody who lives there was rescued.** "you start out alone, and gradually you rescue all of the inhabitants and they move onto the island. it almost becomes like animal crossing in a way".
- **You send them out, and it can end badly.** "you have to like send your villagers out to their doom sometimes lol".
- **Somebody who's lost can be gone for good, but not always.** "sometimes they COULD come back, like you think they're dead but wash back up on shore".
- **Pixel art for playing, clay for the scenes that matter.** "the main gameplay is in the normal pixel art style but then we dip into the "claymation" style for important scenes and maybe stuff like sitting around the campfire".
- **Night 8 stays chaotic, and an ordinary night doesn't risk the whole village.** "i'm worried about it losing the kind of fun chaos of night 8, like we can't make so every single night you're risking killing 8 villagers right?"
- **It goes on past night 8.** "i think we probably need to extend past night 8 anyway right?"
- **Scenes stay, and cards that explain somebody go.** About the intro of the balloonist, with his name in big letters and what he does: "that feels very arcadey. the scenes themselves are fine but we shouldn't like, say how they work like this so plainly".

## Why not supplies

- They make losing a boat matter less. A boat that sinks takes 4 supplies with it, and its crew brings back 3 when they're rescued.
- They make the day about what can be afforded. With every boat in on nights 1 to 8, a run is still 6 short, so some of the day goes to paying for the night.
- They don't stand for anything. The owner, about the oil run: "just a unit that doesn't mean anything".

Three lost boats, which is how a run ended before, was clearer. But one boat was like any other, and the day had nothing to do with it. Both are a counter that ends the run.

## How a day goes

1. **Day.** There's time for three things, as now, but they're for the island and the people on it. Nothing by day is ever a race.
2. **Evening.** Everybody is at the campfire, and something turns up out on the water. You pick who goes, or that nobody does ("An evening", below).
3. **Night.** You lead them out and back with the light, between the rocks and whatever else is in the water.
4. **Morning.** Somebody new is at breakfast, or a chair is empty.

## An evening

**It's a scene you sit in, and who goes comes out of the conversation** (the owner, 31 December 2026: "something much more in depth than just portraits", over three mocks of a screen with a face and a button for each person).

1. They're at the fire already, talking to each other and not to you.
2. You sit down next to somebody, or in an empty seat, and there's time for one or two more things: ask something, poke the fire, only listen. So it takes many evenings to know them.
3. Somebody sees a light out at sea, and they react to it and to each other.
4. You send somebody, or nobody. Whoever goes rows out with the lantern, and that's the light you follow from the lighthouse. They can say no, and somebody else can go.
5. You walk them down to the dock, and then you climb up to the light.

- **A full one every few nights, and about 20 seconds in between.** A big scene every night would get old.
- **It's always clear what has to be done and what the lantern is for** (the owner, 1 January 2027, after playing the mock: "it's not clear why someone gets a lantern given to them", and otherwise "liking it all a lot"). The choices say "Send the cook", not "Give it to the cook".
- **Nobody explains how to play** (the owner, 1 January 2027, about "If you put your light in front of a boat at night, it follows": "I want instructions to feel more organic than this", and no characters who say things like "press a to jump!"). What the light does is something that happens
  (a boat takes your campfire for the lighthouse, and comes to it), or that somebody went through ("I just went where your light went"). At night the words say what there is to see, never what to do about it. Whoever doesn't get anywhere on the first night sees a ring on the water after 3 seconds, without words (`helpFor`, `src/hint.js`). `test/village.test.js` looks for lines that tell the player what to do.
- **Nobody who has just got here is left at the dock** (the owner's point, the same day: "it's pretty silly that you bring the cook on the island and then just immediately go to bed and leave him at the dock"). Once he's down from the lamp, and before he goes to bed, they sit down at the fire with him (`welcomeOf`, `src/eveningwords.js`), the first time each of them gets here. Somebody new needs a scene there too. The cook is fetched from the beach the same night when he lost his boat, not the next morning.
- **The keeper knows what a lighthouse does** (the owner's point, the same day: "why doesn't the lighthouse keeper know what a lighthouse does"). Nobody tells him, and he never finds it out. On the first evening he's only late: it's his first night, and he was going to light the lamp after dinner.
- **The words at the fire are fine as they are** (the owner, 1 January 2027), apart from what explained things.
- **What happened before is in it**: who went last time, who's missing, and what you did about it.
- **It takes more writing than anything else in the game.** That's what would make people love it, and it has to be planned for like the pictures.

## Why anybody would be sent

It has to be for something you want. If staying in costs something every night, that's supplies again.

| What's out there | What it's for |
|---|---|
| Somebody adrift | The only way the village grows: you risk a friend for a stranger |
| Something a villager wants, on a wreck | They do something new with it by day, and it stays on the island |
| The kaiju, on its night | Everybody comes along, and one of them can take the dangerous job |

- **Nobody has to go.** You hear in the morning what came of it: "The light out there went out around three." Somebody adrift may come by again, as now.
- **A job needs somebody in particular.** Otherwise players send whoever they like least, every time. That's funny once.
- **Now and then somebody goes without being asked.** It's always said in the evening, so there's time to lead them.

A villager in a boat works like the player's own boats do now: it follows the light, and stays where it is without it.

## Finding out what people are like

**The game never says what somebody is good or bad at.** The table under "Who lives there" is for whoever builds it, and none of it is ever on the screen. You find out like this:

- **From what they say.** The carpenter says "I'd be there before your coffee's cold. It only leaks a little", and not "Fast, but leaks".
- **From what the others say about them**, at the campfire.
- **From what happens.** The boat fills up, and you see it.

A first scene is the clay pictures and nothing else: no big name, no colors shooting out from behind it, no lines about what they do and no "Go on". It ends by itself, or with a press anywhere. You hear somebody's name when they've moved in and say it, or another villager does.

The same goes for dangers. The first time, somebody on the island or a letter says something about it, and the rest can be seen on the water. **What's about to go wrong still has to be plain to see**: not explaining somebody isn't the same as not warning anybody, and a boat that's in trouble says so as it does now.

## Chaos without risking everybody

**Most nights one or two villagers are out, or nobody.** What makes a night busy is boats that are passing by, and the dangers around them. They're in trouble and you want to save them, but they aren't people you live with. They bring parts, letters and
things for the island, and the light has to choose between them and your friend.

| | Who's out | What can happen to them |
|---|---|---|
| Most nights | Passing boats, and nobody or one or two villagers | A villager who sinks and isn't picked up goes missing |
| A quiet night, now and then | Nobody you know | Nothing |
| Night 8 | Everybody, all at once | Whoever sinks is fished out by the others, and is only out of the fight |

**So night 8 can be a mess without wiping out the village.** Losing boats makes the fight harder, and that's what's at stake. Only somebody you pick for a really dangerous job, such as taking the bomb pie right up to the kaiju, can go missing that night, and the
game says so before you pick. The battleship can still win it without that job, or it would be no choice.

## Who lives there

The five from `src/people.js` come first, because they have pictures, words and an intro already.

Never shown to the player:

| Who | Good at | Bad at | When you send them |
|---|---|---|---|
| The cook | Feeds whoever he picks up, so they hold on longer | Slow: his boat is full of pots | Packs a lunch for everybody, in case |
| The carpenter | Her boat is fast | It leaks, so she can't stay out for long | Says that this one won't sink |
| The pirate | Pirates let her go once a night | Won't go near a whirl of bubbles | Sleeps with her boots on, so she's ready |
| The balloonist | Sees rocks through the fog | Drifts when there's wind | Says that he's been in worse |
| The singer | Isn't called by sirens, and drowns them out for others | Everything else hears her too | Has written a will, and you're not in it |

If people can be lost for good, five isn't enough. It takes 10 to 12, and each needs a picture, an intro, a way to get there and a lot of words. **That's most of the work in this plan**, and it's why the test comes first with three.

They aren't only useful. Each has a place to live, something they do by day, something they want, and somebody they don't get along with.

## Missing

**The game never says that somebody is dead. It says that they're missing.** There's a dark window, and a reason to look at the beach every morning.

What happens when a boat goes down:

1. **They're in the water first.** Another boat can still get them that night. Losing somebody takes two mistakes, or a choice.
2. **If nobody does, they're missing.** The game decides then and there whether they'll come back, and when. It never tells.
3. **Signs wash up**, for the ones who come back and for the ones who don't: a hat, an oar, a lunch box. A sign that only meant one of the two would give it away.
4. **After about a week the others hold a small funeral on the beach.** The house can be kept as it was or given to somebody new.
5. **Some wash up.** You find them yourself, by combing the beach. If their house was given away, that's an awkward morning.

To start with, 1 in 4 comes back, after 2 to 20 days. Both numbers are guesses. If it happens a lot, sending somebody isn't scary anymore.

**Coming back doesn't undo it.** They have a story, and something about them has changed:

- The cook lived on a rock, and now he can't stop talking about seaweed.
- The pirate went back to the pirates for a while, and has new friends there.
- The singer missed her own funeral, and wants it done again.
- The carpenter comes in on a better boat than any she has built for you.
- Somebody comes back quiet, and won't go out on the water anymore. They look after the garden now.

Leaving the lamp on for somebody who's missing could be one of the things to do. The game wouldn't say whether it helps, but it can't pretend either: if it does nothing, no words may hint that it does.

### Closing the page

A night that's left starts over now, so closing the page would bring anybody back. Instead:

- Who was sent is kept as soon as they leave the dock. A night that starts over has the same people out there.
- Somebody who goes missing is kept at that moment. A night that starts over goes on without them.

You can still close the page while they're in trouble and lead them again. That's fine: a phone that rings shouldn't cost anybody their life.

## Clay and pixels

Playing is in pixel art: the sea, the island, walking around. Clay is for when it's about somebody's face. The game does this already in the opening, the goodbye, the kaiju's scene and the intros.

| Scene | When |
|---|---|
| Moving in | Once for each person |
| Being sent out | The first time for each person, and before a dangerous job. After that it stays in pixels, or it's in the way every evening |
| The campfire | Some evenings, before you pick who goes |
| The funeral | Once for each person who's missing for long enough |
| Washing back up | Every time. It's rare |

**The campfire is where you get to know them**, and the last thing you see before somebody goes out. Two or three of them talk, and you only listen. When somebody is missing, their seat is empty and nobody sits there. There's a fire at the camp in the game already, and `src/campfire.js` is how it sounds.

- **The carpenter doesn't wink.** Her shut eye was "too bulbous" and looked "like a tumor or something" (the owner, 1 January 2027), so use her picture with both eyes open (`meet/carpenter-grins`). The one that winks is `meet/carpenter-face`, which her intro in the game still has, with a flatter eye since.
- **The carpenter and the pirate have their new heads and hair at the fire too** (`docs/intros.md` says how they differ). Their pictures in `fire/` are cut out of the ones in `meet/`, so they have to be made again whenever those are.
- **A scene is short and can be skipped**, and with less motion it's a still picture.
- **The game goes on without a scene** when its pictures don't come, as it does now.
- **The clay models of the carpenter, the pirate and the cook are in `clay/`**, with everybody else who has an intro, and the keeper (`clay/cpp/`). What the campfire's own pictures are made of is there too (`clay/campfire.py`). Each new person and each new scene is a lot of work. To keep that small, the campfire is one picture of the fire with each person as a piece of their own, so any of them can be there
  or not. That way 12 people take 12 sets of pictures, and not one for every group.

## What there is to lose

There's no counter, and running out of something never ends it. At worst everybody is gone, and it's how it was at the start: you, alone with the light. Then one night there's a lamp out there.

**The kaiju ends a chapter**, and it comes when the village is big enough, not on a night with a number. About 8 people is a first guess, and that would take 15 to 20 nights. There has to be time to know somebody, lose them and get them back. "Night 8" on this page means that night, whenever it is. Everybody on the island comes out to help, so the more you've brought home, the better it goes, and the more chaotic it gets. After that a ship comes, and the keeper can sail home. The village stays, and the next keeper takes over.

## What it would change

These hold in arcade mode, and the village does it its own way.

| Now | Here |
|---|---|
| A run ends when supplies run out | There are no supplies, and only the kaiju could end a run |
| Five people move in, one per run at most | 10 to 12, whenever they're rescued |
| Once somebody has moved in, they stay for good | They can be lost |
| Nobody who could move in ever drowns | Before they've moved in, that's still true |
| A run is never kept in the middle of a night | Who's out and who's missing is |
| Night 8 is the kaiju and the first ship home | Both come when the village is big enough |
| Whoever turns up for the first time gets an intro with a card that says what they do | Only the scene |
| Every run starts without upgrades | Open: a village that goes on might keep what it has built |

**What stays:** the light and how boats follow it, the fog, the dangers, the ruin, the kaiju, the pictures in the intros, what keepers leave behind, the opening and the goodbye.

**What needs a new job:** the garden (dinner, or flowers to give), forecasts that bring supplies, the boats that bring them, and feats that count them. The cook's dinners from the oil run (`dinners.md`) fit well: he makes something for whoever goes out.

**What becomes better than it was:** the player's own boats. Dynamite, the decoy and the rescue boat get somebody at the oars, so sending one is a decision.

## Still open

- **What if the kaiju wins?** One way: the lighthouse is a ruin again (`src/ruin.js`), and everybody has to help repair it. Nobody is lost because of a fight that they weren't sent into.
- **How many boats pass by?** Enough that the light is always needed somewhere, and few enough to look after a friend. The nights in the game now are the place to start.
- **What does it cost to lose a passing boat?** What was on it, for now. If that's too little to care about, somebody on the island could know them.
- **How do nights stay different for that long?** Now each one is harder than the one before until night 8. A longer chapter needs quiet nights, and nights that are about somebody, in between.
- **How sad can it be?** The jokes should make it hurt more, and not make it a game about not caring.

## The test

**Built on 1 January 2027, and not played by the owner yet.** "Start a village" on `test.html`: five nights, about half an hour of playing, and nothing is kept from it there. It's there to answer one question: **do you feel bad when somebody in particular doesn't come back?** If not, the rest of this isn't worth building.

Three people, all with pictures already: the cook, the carpenter and the pirate.

| Night | Who's there | What's out there |
|---|---|---|
| 1 | Only you | The cook, on his houseboat. He's always headed for a rock, and has to be led away from it. If he hits it, the sea takes him to the beach (both the owner's ideas, 1 January 2027) |
| 2 | The cook | The carpenter, holding on to what's left of her porch. The cook is the only one to send |
| 3 | And the carpenter | The pirate on her barrel, with a pirate ship around. The first time there's a choice of who goes |
| 4 | And the pirate | The cook's big pot, on a wreck far out. Nobody has to go |
| 5 | Everybody | Two people adrift at once, and one light. You can send one villager, two or nobody |

- **By day** there's one short talk with each of them, the beach, and one thing that each wants. No garden, shed or forecast.
- **The first one to go missing by night 4 always comes back**, on the morning before night 5 or after it. With 1 in 4, most people who try it would never see it happen. Nothing on the test page says so until it's over.
- **After night 5** a last morning shows who's there and who isn't.
- **Boats pass by from night 2**, as many as on those nights now, so that a night is as busy as in the game.
- **One full evening at the campfire**, before night 4, and short ones before the others. They use the clay faces there are, and stand-ins for the bodies. The scripts are in `src/eveningwords.js`.
- **No kaiju.** Whether everybody at once is as much fun as night 8 is now is a test of its own, after this one.
- **No supplies**, and nothing ends it early.

What it takes:

- A set of rules of its own (`src/village.js`): who lives there, who's out, who's missing, and when they come back. It never draws or touches the page, it uses `game.random`, and it has tests.
- Villagers in boats, on top of what the player's own boats do in `src/sea.js`.
- The evenings at the fire, and the words for all of them. Nobody's strengths are said. An evening is played as a mock first.
- A chair, a window that's lit or dark, and somebody washed up on the beach.
- `npm run odds -- village`, with a simulated player more like a person. The plan was to lose somebody in about 1 of 6 trips when it's careful, and that sending the right one works clearly better than sending anybody.

How that came out:

- **On a phone upright about 1 of 5 trips don't come back, and on one sideways or a computer only about 1 in 20.** The sea is so small upright that there's hardly any room to get away. So on a computer it can happen that everybody always comes back, and then the test doesn't answer its question. A person loses more than the simulated player does, so it's left as it is until somebody has played it.
- **Who goes makes hardly any difference to how many come back** (within what's chance, at 30 times each). They row differently, and that can be noticed, but there's no right one to send yet.
- **Staying at the dock is safe.** A rowboat without light stays where it is, so leaving them there loses fewer of them upright than leading them, and gets fewer people in.

What to look for while playing it:

- Whether you think about who to send, or always send the same one.
- Whether you ever keep everybody at home, and whether that felt like a choice.
- Whether you look at the beach differently once somebody is missing.
- Whether you closed the page to save somebody.

## A glowing path

On the test page (the owner's idea, 2 January 2027): "you get some kind of upgrade that lets you draw a light path for a boat to follow", so that a night with two boats out feels "less micromanagey", and "you'd still have to correct to get around rocks from time to time". It's `src/glow.js`.

- **The light leaves it**, so there's still one way to move a boat. After Glow is pressed, the light leaves a glow where it goes until it's let go. The boat closest to where it starts follows it.
- **It doesn't know about rocks.** A light right on somebody takes over, and they find the glow again afterward. One that they can only see, for somebody else, doesn't.
- **There's one at a time, for 26 seconds**, and only somebody who was sent out follows it. If every boat did, one line to the dock would be enough for a whole night.
- **Sea monsters take somebody on it for a boat that's being led.** Otherwise they come up right where a boat is headed, and on an upright phone that got somebody on about half of the nights.
- **What it's worth**, for a simulated player on 80 nights like the one on the test page (upright phone, sideways, computer): without it, 57, 81 and 68% of the people out there are fetched, and everybody is done after 113, 38 and 36 seconds. With straight lines and nobody minding them it's 39, 49 and 56%. With lines around rocks, and the light back on somebody who's in danger, it's 55, 69 and 63%, after 73, 25 and 25 seconds. So it saves time and not people, and it punishes carelessness. Whether it's more fun is for the owner to say.
- **Not decided:** when it's found. The plan is that the carpenter builds it from a load of lumber, after a night when two things come at once.

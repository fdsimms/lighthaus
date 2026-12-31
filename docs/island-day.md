# A day on the island

In the game since 28 December 2026 (`src/day.js`). By day the island is a small, calm place to look after, and at night there's the job. What was done by day
decides what the night is like.

## How it works

- There's time for 3 things a day. The sun only moves when something is done, so nobody has to hurry.
- A board says what's coming tonight, so most things are an answer to one of the dangers.
- Things show up as the dangers do: 4 on the first day, and up to 6.

| What | What it does |
|---|---|
| Beach | 4 to 6 things wash up, and more after a night when something sank. He can carry 3. There's always enough for one of the three things the shed can make. |
| Shed | Makes one of three upgrades, for 2 or 3 parts. This took the place of three free cards every morning. |
| Garden | 2 supplies a day after it was picked, 4 after two days, 6 after three. If tonight takes more than that, it has as much as is missing. |
| Dock | Feeds the sea monster, and takes one off tonight's sea monsters. After 3 days in a row it's on the keeper's side for the run, and only goes after pirates. |
| Lighthouse | With a clean lens, a patch of fog is gone until morning once the light has been on its rock. What drifts in from night 7 opens more, for twice as long. |
| Camp | A sailor who was picked up last night has breakfast. It takes no time, and there's time for one more thing that day. |

What was tried and didn't work:

- Breakfast that took time and supplies, with a sailor who stayed for days: 13% of runs got home instead of 24%, because a rescue comes after a bad night.
- Nights that used 4 supplies and 2 more every night: 55 to 90% got home. Now it's 6 and 2 more.
- A night could start that was already lost. So when there can't be enough for tonight, the last bit of time is kept for the garden (`mustPick`).

What each answer is worth, for a player more like a person on night 7 on a phone held upright: of its boats 53% are lost on a usual night, 48% with the monster fed, and 34% with it
on the keeper's side. A simulated person forgets one rock in five in the fog. With a clean lens it loses 54%, 55% and 42% of its boats on nights 7 to 9, instead of
61%, 61% and 48%, and about as many as without on nights 2 to 6.

There was a nap in the cottage too, until 29 December 2026, for a keeper who nodded off at night. That danger is gone (the owner's choice), so the cottage has nothing to do for now.

How whole runs go (upright phone, sideways phone, computer), for a player more like a person. It's 100 runs each for sailing home, and 40 with perfect aim:

| | Before the day | With it |
|---|---|---|
| Sails home | 11%, 16%, 36% | 14%, 28%, 53% |
| Sails home, with perfect aim | 78%, 88%, 90% | 93%, 80%, 98% |
| The middle run ends on, doing nothing by day | | night 4, 4, 4 |
| The middle run ends on, making nothing in the shed | | night 5, 6, 7 |
| The middle run ends on, with every upgrade found | night 6, 6, 8 | night 6, 7, 9 |

A night by itself is as hard as it was.

## Supplies (the owner's idea, 28 December 2026)

In the game since 28 December 2026 (`src/supplies.js`), instead of three lost boats. Losing boats doesn't end a run. Running out of the supplies they bring
does, so each lost boat makes the days after it harder. Sailors who are picked up bring a part of what their boat carried.

- A run starts with 10.
- A boat that gets in brings 4. A crew that's picked up brings 2.
- Night 1 uses 8, and each night after it uses 2 more, and 3 more from night 6: 8, 10, 12, 14, 16, 19, 22, 25. Before people moved in it was 2 more on those too.
- The spare boat, which used to be one more boat to lose, is one more boat that brings supplies every night.

Before the day, how many runs sailed home (upright phone, sideways phone, computer). It's 60 runs each, and 40 for the last column. The spare boat couldn't be picked in the
runs with supplies:

| Sails home | 3 lost boats | Supplies | Supplies, with nights that use 1 less |
|---|---|---|---|
| Perfect aim | 58%, 60%, 73% | 87%, 85%, 87% | 95%, 98%, 100% |
| More like a person | 5%, 7%, 22% | 7%, 10%, 28% | 23%, 20%, 58% |
| Ignores sea monsters and sailors | 0%, 0%, 2% | 0%, 0%, 8% | 8%, 3%, 30% |

Still open:

- To decide: what supplies are. One number is easy to read. Food, oil and wood would be three reasons to want one boat more than another, and then a
  boat has to show from far away what it carries.
  On `test.html` since 31 December 2026: supplies are oil, and a boat with a green lamp brings food for the cook instead (`src/dinners.js`). Wood is left out until the owner has tried it.
- To decide: whether the night's oil comes out of them. On `test.html` it does, and it's the same amount however long the light is on, so nobody has to save light.

## People who move in (the owner's idea, 28 December 2026)

In the game since 28 December 2026 (`src/people.js`). It isn't every sailor (the owner's choice): there are five people, each with their own way of getting here. A
sailor still only stays for breakfast.

| Who | How they get here | From night | What they do for a day |
|---|---|---|---|
| Cook | On a houseboat | 2 | 2 more supplies |
| Carpenter | Holding on to what's left of her boat | 2 | One part less for what's made in the shed |
| Pirate | On a barrel, after a pirate ship was wrecked | 3 | No pirates that night |
| Balloonist | In the basket of his balloon | 4 | Lanterns on the 2 rocks farthest out, so boats steer around those |
| Singer | On a boat of her own | 5 | No sirens that night |

- Somebody comes on about 4 nights out of 10, and always after two nights with nobody.
- Three of the five can't steer, so another boat has to be led to them, or the rescue boat (the owner's idea of shipwrecked people on driftwood, the same day).
- Their boats bring no supplies, and getting them takes the light away from the boats that do. That's the choice at night.
- They never drown. Whoever isn't picked up drifts away, and can come by again on another night.
- One of them helps each day. It takes no time, and nobody helps two days in a row. That's the choice by day.
- Once they're in, they stay for good, in every run after it too (the owner's choice, 29 December 2026, over leaving when the run ends). It doesn't matter how that run goes on.
- One moves in per run at most (the owner's choice, 29 December 2026). With as many as came, a simulated player who's more like a person had met all five after about 2 runs, and
  then nobody new came anymore. Now it takes 5 or 6.

How whole runs go, for a player more like a person (upright phone, sideways phone, computer). It's 100 runs each, and 40 with perfect aim:

| Sails home | Before them | A first run | A first run, leaving them out there | Everybody there from the start |
|---|---|---|---|---|
| More like a person | 14%, 28%, 53% | 26%, 30%, 46% | 15%, 31%, 37% | 29%, 40%, 71% |
| Perfect aim | 93%, 80%, 98% | 78%, 93%, 95% | 80%, 95%, 98% | 93%, 100%, 100% |

So a run gets easier with everybody who moves in, from the first nights on, and later runs aren't made harder for it.

That's with fog that hides the rocks, from night 7 on. It got 18%, 23% and 43% of 200 first runs home, instead of 25%, 29% and 49%. Fewer banks of fog didn't help, so those nights
use 1 supply less instead: 22%, 30% and 49%.

Nights from 6 on use a bit more, because of them. Starting a run with 8 supplies instead got as many runs home, but 28%, 29% and 18% of them were over by night 4, and
now it's 14%, 16% and 9% (200 runs each, measured while more than one could move in per run).

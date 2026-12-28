# A day on the island

In the game since 28 December 2026 (`src/day.js`). By day the island is a small, calm place to look after, and at night there's the job. What was done by day
decides what the night is like.

## How it works

- There's time for 3 things a day. The sun only moves when something is done, so nobody has to hurry.
- A board says what's coming tonight, so most things are an answer to one of the dangers.
- Things show up as the dangers do: 4 on the first day, and up to 7.

| What | What it does |
|---|---|
| Beach | 4 to 6 things wash up, and more after a night when something sank. He can carry 3. There's always enough for one of the three things the shed can make. |
| Shed | Makes one of three upgrades, for 2 or 3 parts. This took the place of three free cards every morning. |
| Garden | 2 supplies a day after it was picked, 4 after two days, 6 after three. |
| Dock | Feeds the sea monster, and takes one off tonight's sea monsters. After 3 days in a row it's on the keeper's side for the run, and only goes after pirates. |
| Cottage | A nap takes one off how tired he is. |
| Lighthouse | A clean lens takes one off the fog. |
| Camp | A sailor who was picked up last night has breakfast. It takes no time, and there's time for one more thing that day. |

What was tried and didn't work:

- Breakfast that took time and supplies, with a sailor who stayed for days: 13% of runs got home instead of 24%, because a rescue comes after a bad night.
- Nights that used 4 supplies and 2 more every night: 55 to 90% got home. Now it's 6 and 2 more.
- A night could start that was already lost. So when there can't be enough for tonight, the last bit of time is kept for the garden (`mustPick`).

What each answer is worth, for a player more like a person on night 7 on a phone held upright: of its boats 53% are lost on a usual night, 48% with the monster fed, 34% with it
on the keeper's side, and 47% after a nap. A clean lens shows nothing, because the simulated player sees through fog.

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
- Night 1 uses 8, and each night after it uses 2 more: 8, 10, 12, 14, 16, 18, 20, 22. Before the day it was 2 less.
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
- To decide: whether the night's oil comes out of them. That would make a long night cost something.

## People who move in (the owner's idea, 28 December 2026)

Sometimes you meet somebody who then lives on the island with you, and does something for you.

- They can be sailors you rescued at night, so a rescue matters for longer than one night. For now one only stays for breakfast.
- Each has a job of their own, such as fixing boats or cooking.
- To decide: whether they stay from one run to the next. Right now a run starts with nothing, and an earlier one only adds upgrades that can be found
  (the owner's choice over permanent boosts). Somebody who stays changes that.
- To decide: whether what they do is a permanent boost, or one more thing there is to choose in a day.

## Shipwrecked people on driftwood (the owner's idea, 28 December 2026)

They come floating in on driftwood and can't steer, so a boat has to be led to them.

- Until now the only people in the water were from boats you had lost yourself. These come by themselves, so there's a choice: send a boat out of its
  way for them, or bring it straight in.
- They'd be a way to meet the people who move in.
- To decide: what happens to them when no boat comes.

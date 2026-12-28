# A day on the island

A plan. There's a mock of it, and none of it is in the game yet.

By day the island is a small, calm place to look after, and at night there's the job. What was done by day decides what the night is like.

## In the mock (28 December 2026)

- There's time for 3 of 6 things a day. The sun only moves when something is done.
- A board says what's coming tonight, so each thing is an answer to one of the dangers.
- Fishing at the dock feeds the sea monster, a clean lens shines through fog, and flowers are pressed into oil.
- Wrecks wash up on the beach. What's in them is built into something lasting in the shed, which would take the place of the three cards in the morning.
- A sailor who was rescued last night stays for breakfast.

## Supplies (the owner's idea, 28 December 2026)

Losing boats doesn't end a run. Running out of the supplies they bring does, so each lost boat makes the days after it harder. Sailors who are picked
up bring a part of what their boat carried.

It can be played on `test.html`, under "What ends it" (`src/supplies.js`). In the game itself, three lost boats still end a run.

- A run starts with 10.
- A boat that gets in brings 4. A crew that's picked up brings 2.
- Each night uses 6, and 2 more every night after that: 6, 8, 10, 12, 14, 16, 18, 20. It was 1 less each night at first, and that was much easier than
  three lost boats: 20 to 58% of the runs of a player more like a person got home, instead of 3 to 23%.
- The run is over as soon as there can't be enough for the night anymore, even if every boat that's left gets in. So nobody plays on in a run that's lost.
- With the ship home in, a keeper with too little left can still sail home. He just can't stay.
- There's no spare boat to pick, because that's for a run that lost boats end.

`npm run odds -- supplies`, 60 runs each, with every upgrade to be found (upright phone, sideways phone, computer):

| Sails home | 3 lost boats | Supplies |
|---|---|---|
| Perfect aim | 58%, 60%, 73% | 87%, 85%, 87% |
| More like a person | 5%, 7%, 22% | 7%, 10%, 28% |
| Ignores sea monsters and sailors | 0%, 0%, 2% | 0%, 0%, 8% |

- That's without spending any. What the day costs has to come out of the same 10, so a boat has to bring more than 4 once there's something to buy.
- To decide: what supplies are. One number is easy to read. Food, oil and wood would be three reasons to want one boat more than another, and then a
  boat has to show from far away what it carries.
- To decide: whether the night's oil comes out of them. That would make a long night cost something.

## People who move in (the owner's idea, 28 December 2026)

Sometimes you meet somebody who then lives on the island with you, and does something for you.

- They can be sailors you rescued at night, so a rescue matters for longer than one night.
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

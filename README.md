# Lantern Chain Escape — 1,728 Seeded Rooms, 3 Locks, 9 Clues, 1 Candle Clock

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/hiyamahym-web/lantern-chain-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/hiyamahym-web/lantern-chain-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**Bank a clue to light a lantern and freeze the candle clock; carry it
unbanked and one wrong guess snuffs the whole chain.**

A complete escape room in a single frame: a lantern-lit treehouse library
in paper-cut winter style. One room, three locks (crystal, silver, gold),
a keypad safe, a three-symbol clock dial, clues hidden in plain sight
(the planting year on the plaque is the safe code; the painting's
lanterns remember the dial order), and an inventory of everything found.

## Scale, honestly

- **1,728 seeded rooms** (12 x 12 x 12), each generated from one seed:
  keypad code, dial order, brass-key hiding spot, lantern colours,
  bookshelf and snowfall all vary.
- **Seed-verified 1,728 / 1,728**: a solver in `game/src/seed.js` walks
  the full lock chain for every seed before any room is shown.
- 3 locks, 3 keys, 9 clue beats, 6 hiding spots, 6 dial symbols,
  a 300-second candle clock that banking clues freezes.

## How to play

Click hotspots to search and read. Carry clues to the fireplace and bank
them (or press B) to light lanterns and freeze the candle — or gamble:
a wrong keypad code while carrying clues loses them and resets the chain.
Type digits for the keypad, click dials to turn them, click the door
when you hold keys. Enter tries the door.

Art direction: **Lantern-lit Paper-Cut Winter**.

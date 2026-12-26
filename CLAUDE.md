# Turnip Bottom

A cozy browser game: Minecraft-style digging and building plus Stardew-style farming and town life. Plain JavaScript and WebGL, no framework.
The owner (Mike) works from his phone: keep explanations short and plain, and never ask him to run commands.
It began as "Hearthblock Valley" (made with Antigravity). He disliked that name: never use it.

## Layout
- `src/index.html`, `src/css/game.css`: the page and its own styles. Tailwind classes are compiled in at build time.
- `src/js/world.js`: block types, land generation, and the store of player changes. **Pure code, no browser calls**, so the multiplayer server can run the same file. Uses whole-number hashing so every device gets the same land.
- `src/js/valley.js`: the rules (dig, place, plant, chests, animals, new day). **Pure code**, run by the server and by phones. `apply(action, who)` checks and does one action; every change is noted in a delta that others `load()`.
- `src/js/online.js`: sign-in screens, valley list, the live connection, friends panel, chat.
- `src/server/worker.js`: accounts, valleys, invite codes (D1). `src/server/room.js`: `ValleyRoom`, one Durable Object per valley; owns the land, the clock and the day. `names.js`: name and chat filter.
- `src/js/mesher.js`: one 16x16 chunk of blocks -> packed triangles, plus sunlight and lantern light.
- `src/js/terrain.js`: streams chunks around the player, redraws changed ones, skips unseen ones.
- `src/js/main.js`: everything else, for one player's screen (tools, crops, villagers, festivals, menus, controls, physics, drawing).
- `dist/`: the built game (`index.html` is one self-contained file) and the built server (`_worker.js`). **Run `node build.mjs` and commit `dist/` with every change.** The build uses `/opt/npm-tools` if there is no `node_modules`.

## Rules
- The farm and town fill x and z 0 to 35, ground at y 8. The world runs -512 to 511, y -32 to 47.
- Saves hold the seed plus changed blocks. If land generation changes, bump `GEN_VERSION` and handle old saves. Never change `SAVE_KEY` without moving saves over.
- **Never change the valley directly from main.js.** Use `act({t: ...}, {energy, pay, now, done})`: alone it happens at once; with friends it is a guess until the server agrees, and loot is only given on the server's yes.
- The bag, gold, energy and tools belong to the player and the server just stores them (it does not check them).
- Blocks redraw themselves. Call `rebuildWorldMesh()` after changing crops, the season or the festival.
- Don't rebuild big shapes every frame: use a stored buffer with `placeAt()` (see trees and clouds).

## Tests
Run all of these before pushing:
`node tests/world.test.mjs`, then `node build.mjs --test`, `node --no-warnings tests/server.test.mjs` (server, honest and sneaky clients), `python3 tests/play.py` (alone), `python3 tests/together.py` (three devices in one valley). `tests/fake-cloudflare.mjs` stands in for Cloudflare.

## Deploying
`wrangler.jsonc`: Worker `tbot`, address `tbot.thatglasshouse.com`. Cloudflare setup had not been done as of 2026-12-26 (check before assuming it is live). Don't touch Mike's other Workers.

## Plan (agreed 2026-12-26)
1. **Big diggable world**: done.
2. **Playing together**: built and tested 2026-12-26, waiting to go live. Uses the approach from Mike's other game Oakharrow (repo `cinderglassrealm/cinderglass`, `_worker.js`): Cloudflare Worker, D1 for accounts, one Durable Object per valley, recovery codes, usage tracker. The server must own the world: players send actions, the server applies `setBlock` and tells everyone.
3. **More to do**: crops, villagers, quests, animals, deeper caves with monsters.
4. **Phone polish**, then maybe the Play Store.

How step 2 works: each player owns up to 3 valleys and invites up to 8 friends by code; friends can visit while the owner is away; time stops when nobody is on; the day ends when everyone online who can build is in bed; own money and items plus shared chests; visitors can't build until the owner lets them; no player fighting; accounts are separate from Oakharrow; the first account made can read `/api/admin/usage` and `/api/admin/reports`.

# Turnip Bottom

A cozy browser game: Minecraft-style digging and building plus Stardew-style farming and town life. Plain JavaScript and WebGL, no framework.
The owner (Mike) works from his phone: keep explanations short and plain, and never ask him to run commands.
It began as "Hearthblock Valley" (made with Antigravity). He disliked that name: never use it.

## Layout
- `src/index.html`, `src/css/game.css`: the page and its own styles. Tailwind classes are compiled in at build time.
- `src/js/world.js`: block types, land generation, and the store of player changes. **Pure code, no browser calls**, so the multiplayer server can run the same file. Uses whole-number hashing so every device gets the same land.
- `src/js/mesher.js`: one 16x16 chunk of blocks -> packed triangles, plus sunlight and lantern light.
- `src/js/terrain.js`: streams chunks around the player, redraws changed ones, skips unseen ones.
- `src/js/main.js`: everything else (tools, crops, villagers, festivals, menus, controls, physics, drawing).
- `dist/index.html`: the built game, one self-contained file. **Run `node build.mjs` and commit `dist/` with every change.** The build uses `/opt/npm-tools` if there is no `node_modules`.

## Rules
- The farm and town fill x and z 0 to 35, ground at y 8. The world runs -512 to 511, y -32 to 47.
- Saves hold the seed plus changed blocks. If land generation changes, bump `GEN_VERSION` and handle old saves. Never change `SAVE_KEY` without moving saves over.
- Change blocks only through `world.setBlock`; the picture updates itself. Call `rebuildWorldMesh()` after changing crops, the season or the festival.
- Don't rebuild big shapes every frame: use a stored buffer with `placeAt()` (see trees and clouds).

## Tests
`node tests/world.test.mjs`, then `node build.mjs --test && python3 tests/play.py` (plays the game in Chrome). Run both before pushing.

## Plan (agreed 2026-12-26)
1. **Big diggable world**: done.
2. **Playing together**: sign-in, invite codes, everyone sees the same valley. Copy the approach from Mike's other game Oakharrow (repo `cinderglassrealm/cinderglass`, `_worker.js`): Cloudflare Worker, D1 for accounts, one Durable Object per valley, recovery codes, usage tracker. The server must own the world: players send actions, the server applies `setBlock` and tells everyone.
3. **More to do**: crops, villagers, quests, animals, deeper caves with monsters.
4. **Phone polish**, then maybe the Play Store.

Proposed for step 2 (Mike has not objected, but confirm before building): each player owns a valley and invites up to 8; friends can visit while the owner is away, but time stops when nobody is on; the day ends when everyone online is in bed; own money and items plus shared chests; only trusted people can build; monsters stay in caves, no player fighting; accounts separate from Oakharrow; address `turnipbottom.thatglasshouse.com`.

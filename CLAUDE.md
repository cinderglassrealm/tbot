# Turnip Bottom

A cozy browser game that should **feel like Palia, with Minecraft and Stardew Valley elements** (Mike, 2026-12-27): skills, Focus, villagers, quests, gliding and decorating, on a world you can dig, build and farm. Our own names, people and jokes; copy nothing from those games. Plain JavaScript and WebGL, no framework.
The owner (Mike) works from his phone: keep explanations short and plain, and never ask him to run commands.
It began as "Hearthblock Valley" (made with Antigravity). He disliked that name: never use it.

## Layout
- `src/index.html`, `src/css/game.css`: the page and its own styles. Tailwind classes are compiled in at build time.
- `src/js/world.js`: block types, land generation, and the store of player changes. **Pure code, no browser calls**, so the multiplayer server can run the same file. Uses whole-number hashing so every device gets the same land.
- `src/js/valley.js`: the rules (dig, place, plant, chests, animals, new day). **Pure code**, run by the server and by phones. `apply(action, who)` checks and does one action; every change is noted in a delta that others `load()`.
- `src/js/content.js`: every crop, wild find, bug, fish, dish, craft, skill and town project (pure data, shared with the server). `quests.js`: story, favors, daily requests. `folk.js`: villagers, what they say and like, their daily routes (worked out from the clock so all phones agree), and how they look (`is:`).
- `src/js/looks.js`: every choice in the character creator (male and female, builds, faces, hair, hats, clothes, bags) and the short text a look is saved as. **Add new parts and choices only at the END of their lists**, or saved looks change. Shared with the server. `person.js`: draws any person from a look (pure shapes; `build` once, `pose` every frame). `creator.js`: the creator screen.
- `src/js/life.js`: one player's progress (skills, Focus, quests, friendships, mail, collections) and all its screens. Buttons use `data-do="name|arg"`. Saved in `state.life`.
- `src/js/places.js`: places that aren't part of the valley's own land (inside the farmhouse, the cove and the Burrow). Each is a real piece of the same world far to the east (x 1000 and up), so digging, building, chests, friends and saving just work there. `state.place` / `state.indoor` come from where you stand. `world.canEdit` says what may be changed there. `goTo()` in main.js moves you between places.
- `src/js/house.js`: draws the farmhouse shell (walls show only from inside, so the camera can stand outside) and the newer furniture. Size, wallpaper and floor are `valley.home`, changed by the `home` action. Bigger sizes grow toward the front, so furniture stays put.
- `src/js/burrow.js`: the Burrow, 20 cave floors under the mine (trapdoor at 31,3,2). `floorPlan(seed, day, n)` works out a whole floor; it changes every night (`world.setDay`), and changes made there are thrown away (server too). Creatures: `FOES`; the server only keeps how much puff each has left (`valley.foes`, action `bonk`). Hearts are per player and only on the phone. Treasure chests are per player per day. Walls between you and the camera aren't drawn (`uCut` in terrain.js, and the same sum in `pickTarget`).
- `src/js/cove.js`: Saltbutton Cove, the island town (ferry posts at 21,9,24 and on its dock). Same in every valley, and nobody can dig there. Its people are in folk.js with `home: 'cove'` (`TOWN` and `COVE_FOLK` split them); the second story is `STORY2` in quests.js, which opens once `s7` is done and runs alongside the first.
- `src/js/fair.js`: the four festival games (egg hunt, derby, pumpkins, snowballs). They run on the phone; best scores go through the `score` action to `valley.scores`.
- Friends: the position message has a sixth number for what you're doing (`emoteNow()`: wave, dance, sit, stuck with a big fish). `gift` hands things over (kept by the server if they're away), `help` pulls on a friend's big fish, `heave` pulls up giant crops (`giant` on the middle crop, `of` on the other eight; a phone's guess never pulls one up).
- `src/js/critters.js`: draws animals, pets and creatures from round shapes in separate pieces, kept on the graphics chip. `ANIMALS` in content.js says what each farm animal costs, gives and where it wanders. A pet is `state.life.pet`; the server sends friends a short text of it (`card().e`), and every phone works out where pets walk.
- `src/js/settings.js`: the ⚙️ screen (kept on the device as `tb_settings`), buzzing (`settings.buzz('bite')`), and `createTuner`, which drops picture quality when frames are slow (`quality()` in main.js sets sharpness and view distance; `body.plain` turns off glass blur). Tests don't use the tuner unless `window.__tune` is set.
- `src/js/guide.js`: the first-day guide (`state.life.guide`, 99 = done) and one-time hints (`guide.hint`). `quietHud()` in main.js hides buttons you don't need right now; on phones the shop is in the ☰ menu.
- `src/js/news.js`: What's new. **Add an entry at the top with every update players will notice**: next id, plain words.
- `src/js/map.js`: the map. Where you've been is `state.life.seen` (one bit per chunk, as text), pins are `state.life.pins`. "Walk there" starts a `journey` in main.js: one `findWay` stretch after another, swimming if needed.
- Fruit trees are crops with `tree: true` (`isTree`): planted on grass, no water, `stage` past `days - 1` is how much fruit is on it (up to `MOST_FRUIT`), and picking sets it back to `days - 1`. Anything that checks a crop's soil or season must allow for them.
- `src/js/sheds.js`: coops and barns players place (`valley.sheds`, actions `shed`, `unshed`, `gather`). Real blocks, turned by `r`, protected by `townLand`. An animal's `home` is its shed; `yardOf` is where it wanders. `startPlacing()` in main.js is the outline you walk about with.
- Fish traps: `valley.traps`, filled in `newDay` by `trapped()`. Sprinkler reach is `SPRAYS`.
- Playing alone, main.js saves everything `valley.toSave()` returns (`more`), so new valley fields are kept without extra work.
- `src/js/town.js`: weekly team goals (`GOALS`, `goalsFor`) and town buildings (`PROJECTS`, real blocks laid by `valley.raise` as people `chip` in; nothing can be dug or built on a started one, see `townLand`). Goals earn `valley.stars`, stars unlock buildings, a finished one gives a perk (`valley.has('market')`...). `townhall.js`: its screens. Add buildings only where the land is always level (x up to 44, z 13 to 36), and check columns don't overlap (world.test does).
- `src/js/notices.js`: what villagers say about your valley (`around()` in life.js works out what's true). Said once as news, then mixed in. **Add a few with every new feature.** Where they go once a building is up: `OUTINGS`, `BAND` and `dayOf` in folk.js; world.test walks everybody all day and fails if they hit a wall.
- Saved copies: room.js `backup()` every morning, when nobody has been in for most of a day, and just before going back. Kept: newest 6, plus the last of each of the past 7 real days. `rollBack(id, bags)` sends everyone `back` (close code 4005) and they come in fresh. Owner: Friends panel. Admin: any valley, from the Admin page. Playing alone has no copies.
- Balance (2026-12-30): `animalPrice` climbs after eight animals, `gather` gives one each (the Nest House extra is only for patting by hand), `MAX_HIVES` 16, `MAX_KEGS` 20, `MAX_TRAPS` 8. Check a new money-maker against a bed of crops (about 40 to 60 gold a day with a scarecrow).
- Visiting: `open_valleys` table (the owner opts in), `GET /api/visits`, role 0 with `visit`. Your things travel with you and are saved to your own valley through `/api/valleys/:id/stuff`. `life.travel()` / `homeward()` keep once-a-day things at home as you left them.
- `src/js/wild.js`: forage and bugs, worked out from valley + day + place, so nothing is stored; each player gets their own. `music.js`: made-up-as-it-goes music.
- `src/js/online.js`: sign-in screens, valley list, the live connection, friends panel, chat.
- `src/server/worker.js`: accounts, valleys, invite codes (D1). `src/server/room.js`: `ValleyRoom`, one Durable Object per valley; owns the land, the clock and the day. `names.js`: name and chat filter.
- `src/js/mesher.js`: one 16x16 chunk of blocks -> packed triangles, plus sunlight and lantern light. **Natural land is drawn smooth** (Mike, 2026-12-26: it looked too much like Minecraft): gentle hills follow one rolling surface, dug edges are rounded. Built blocks (Mike: "the square" bugged him) have soft edges, boards and stones run on across blocks (`built()` in terrain.js), glass joins into one pane, grass creeps over the edges of beds and paths, and planks or paving stacked one step at a time turn into a slope (a roof). Only the picture: the blocks and what you stand on are unchanged. Use `groundAt()` to stand things on it.
- `src/js/walk.js`: finds a way to walk (tap to move). In main.js, `tapAt()` decides: use the tool if that does something close by (`useful()`), otherwise walk there, and use villagers, chests, crops and beds on arrival. The 👣 slot only walks. `zoomTo()` sets the camera distance (pinch, − and +, mouse wheel); all the way in is 1st person. Trees and roofs in the way go see-through or push the camera up, never into your head.
- `src/js/terrain.js`: streams chunks around the player, redraws changed ones, skips unseen ones. `painted()` in its shader colours the ground (no square tiles).
- `src/js/main.js`: everything else, for one player's screen (tools, crops, villagers, festivals, menus, controls, physics, drawing).
- `dist/`: the built game (`index.html` is one self-contained file) and the built server (`_worker.js`). **Run `node build.mjs` and commit `dist/` with every change.** The build uses `/opt/npm-tools` if there is no `node_modules`.

## Rules
- The farm and town fill x and z 0 to 35, ground at y 8. The world runs -512 to 511, y -32 to 47.
- Saves hold the seed plus changed blocks. If land generation changes, bump `GEN_VERSION` and handle old saves. Never change `SAVE_KEY` without moving saves over.
- **Never change the valley directly from main.js.** Use `act({t: ...}, {energy, pay, now, done})`: alone it happens at once; with friends it is a guess until the server agrees, and loot is only given on the server's yes.
- The bag, gold, energy and tools belong to the player and the server just stores them (it does not check them).
- Blocks redraw themselves. Call `rebuildWorldMesh()` after changing crops, the season or the festival.
- Focus (the old energy bar) **never blocks** anything; it only makes learning faster. Keep it that way.
- Seasons are 7 days; the 7th is the festival. Out-of-season crops wait, they don't die. Rain comes from `valley.rainy()`.
- A thing with `*` on its key is the starred version. Use `item(k)`, `plain(k)`, `life.have/give/spend`.
- `GEN_VERSION` 2 added buildings to town; `NEW_IN_2` lists where, and older valleys drop edits there. For later versions add the exact cells to `NEW_CELLS`.
- A player has one look for every valley: the server keeps it with the account (`looks` table, `POST /api/look`) and sends it in `hi`; `state.look` is this device's copy. Anyone without one is asked at sign-up, or once inside.
- People stay on the graphics chip (`drawPerson`, `bodyOf`): fewer points further away, and only one new shape a frame. Don't push them into the per-frame lists; a crowd got 10 times slower that way.
- Selling is in the bag (`sellNow`, `unsell` in life.js): one, all, or a group, with Undo for three minutes. Spare blocks and furniture sell at `SPARE` prices in content.js, always below what they cost to buy or make. Seeds can't be sold.
- Walking: `player.pace` (set in `updateSimulation`) drives `myPose()`, then `pose()` in person.js swings hips and knees and keeps the lowest foot on the ground. Tests check the legs that are really drawn (`legsOf`), for you and for a friend.
- Shapes redrawn every frame go into a `Verts`, not a plain list. Don't rebuild big shapes every frame: use a stored buffer with `placeAt()` (see trees and clouds).

- Taps are handled on `pointerup`, and the canvas swallows the pretend click phones send afterwards (it used to close a window the moment it opened).

## Tests
Run all of these before pushing:
`node tests/world.test.mjs`, then `node build.mjs --test`, `node --no-warnings tests/server.test.mjs` (server, honest and sneaky clients), `python3 tests/play.py` (alone, about 6 minutes), `python3 tests/together.py` (three devices in one valley). `tests/fake-cloudflare.mjs` stands in for Cloudflare. The test browser is slow (big time steps), which once hid a black screen that every real phone got, so tests also run with `FAST` (120 pictures a second). Test new movement or camera code that way too.

## Deploying
`wrangler.jsonc`: Worker `tbot`, address `tbot.thatglasshouse.com`. Live since 2026-12-26: Mike connected the repo in Cloudflare, so **pushing to `main` publishes**. Check `https://tbot.thatglasshouse.com/api/health` for the build stamp (from `node build.mjs`). Claude's Cloudflare tools were blocked by auto mode, so deploy only by pushing. Don't touch Mike's other Workers.

## Plan (agreed 2026-12-26)
1. **Big diggable world**: done.
2. **Playing together**: live 2026-12-26. Uses the approach from Mike's other game Oakharrow (repo `cinderglassrealm/cinderglass`, `_worker.js`): Cloudflare Worker, D1 for accounts, one Durable Object per valley, recovery codes, usage tracker. The server must own the world: players send actions, the server applies `setBlock` and tells everyone.
3. **The big seven** (Mike, 2026-12-28: "Let's do it all"), published in batches: map and farmhouse (done), more animals and a pet, real caves (done), things to do with friends, a game for each festival, story chapter two with new villagers and a new place. All done 2026-12-28. He said to leave the egg-to-omelette profit alone.
4. **Earlier**: big Palia-style pass done 2026-12-27 (skills, 77 finds, 7 villagers, 25 quests, cooking, crafting, furniture, glider, rain, the Old Turnip project).
5. **Polish** (Mike, 2026-12-29: "Do the polish then 2 and 3"): settings, auto quality, first-day guide, tidier screen. Then 2 = more to do together (visit friends' farms, team goals, a town you all build up) and 3 = more farm (fruit trees, barns and coops, fishing traps, bigger sprinklers). All done 2026-12-29. 
6. **Backups, balance, villagers that notice** (Mike, 2026-12-30: "Yes"): done. Next on the list: story chapter three. Not chosen yet: Play Store, romance and family.

How step 2 works: each player owns up to 3 valleys and invites up to 8 friends by code; friends can visit while the owner is away; time stops when nobody is on; the day ends when everyone online who can build is in bed; own money and items plus shared chests; visitors can't build until the owner lets them; no player fighting; accounts are separate from Oakharrow; the first account made is the admin (Admin button on the valley list: players, usage, reported chat).

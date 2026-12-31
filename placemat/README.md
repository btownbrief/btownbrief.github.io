# Placemat
Party games for a restaurant table while the food's coming. Plain static site, no build step.

- `js/decks.js`: all the words, clues and prompts. `data/news.json`: the local stories (each drops off after six weeks, or after its `until` date).
- `js/solo.js`: the one-phone games. `js/logic.js`: rules for the everyone's-phones games (pure, tested). `js/party.js`: their screens. `js/net.js`: phone-to-phone messages.
- `js/pals.js`: the pretend friends on the practice table. `js/games.js`: names, colours, rules and drawings on the menu.

How phones talk: the phone that starts a table holds the game and relays screens over Supabase Realtime broadcast. Nothing is stored, there is no SQL to install, and no accounts. The table code is the only lock, so treat a table as semi-private.

Tests: `node test/logic.test.mjs` (rules, instant) and `node test/play.mjs` (plays all 11 games in real browsers at phone size, four phones at once with lost messages and mid-game reloads, against a stand-in relay).

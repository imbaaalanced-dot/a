# itch.io integration for Denkmal TD2

Status: prepared only; no account credential, release approval, or live upload has been supplied.

## Configuration
1. Create an itch.io project page and determine its exact `username/game-slug`.
2. GitHub repository Settings > Secrets and variables > Actions:
   - Secret `BUTLER_API_KEY`: a private itch.io API key (prefer a separate wharf/butler credential).
   - Variable `ITCH_TARGET`: `username/game-slug`.
3. Configure GitHub Environments `itchio-demo` and `itchio-production`. Require a human reviewer for production, and restrict production to protected main.
4. Trigger Actions > itch.io manual publish > Run workflow from the protected main branch. Choose `html5-demo` first. For `html5-release`, enter `PUBLISH` and approve the production environment.
5. On itch.io, configure the corresponding HTML5 upload/channel as playable in browser, and verify it manually after upload.

The workflow checks the HTML entrypoint, runs the existing three baseline test commands, then uploads only `dist/`. It does not change game code or touch GitHub Pages. Note that demo and release channels currently package the same `dist/`; demo content isolation must be implemented and tested before representing a demo as restricted.

## Statistics / ChatGPT integration
The modern API uses `Authorization: Bearer <key>`:
- `GET https://api.itch.io/profile`
- `GET https://api.itch.io/profile/games`

Do not put the key into frontend JavaScript, GitHub source, chat messages, or browser URLs. A ChatGPT-native connector is not currently configured. For interactive ChatGPT access, build a private authenticated MCP bridge with read-only tools `list_games` and `game_stats`, backed by a server-side secret store; expose only whitelisted response fields. Do not expose arbitrary URL fetching or purchase identity data. A hosted bridge requires separate infrastructure and authentication; this repository workflow alone does not connect ChatGPT.

Official references:
- https://itch.io/docs/api/serverside
- https://itch.io/docs/butler/login.html
- https://itch.io/docs/butler/pushing.html

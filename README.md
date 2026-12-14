# Apex Velocity · StreetSmart

An offline browser racer with an optional multiplayer service for private groups of two to six. The garage includes 20 cars, individual engine sounds, paint finishes, four upgradeable components and six circuits with three lengths each.

## Play

[Play Apex Velocity in your browser](https://apex-velocity.pex-elocity.workers.dev/)

- Open `index.html` for offline racing. Use a browser with hardware acceleration and WebGL 2.
- To use accounts on a Mac, open **Start Multiplayer.command**. Alternatively, run `node server/local.mjs` with Node.js 24 and open http://127.0.0.1:8787/. The desktop service listens only on this machine. For a second test driver use a separate browser profile.
- To play with friends elsewhere, use the same deployed Cloudflare game URL. Open **Multiplayer**, choose a driver name and a unique password, and click **Create account**. Choose **Edit photo** to add a lobby picture. Other drivers see your name and picture.
- **Create room** gives the host a code and a copyable invitation. Choose the track, route size, laps, weather and number of drivers. Friends can use the invite link or enter its eight-character code. Each driver chooses a car and clicks **Ready**. Your saved paint and finish appear on the grid, including when two friends choose the same car. Changes to race settings reset readiness.
- The host starts the race when all players are ready. The first finisher starts a 60-second finishing window. The host can reopen the lobby for a rematch. Press Exit twice to leave a live race.

Use arrows to steer, hold Space for nitro and double-tap it for a road spin. Press Left or Right early in flight to roll. See [the driving guide](README.txt) for the full controls.

## Hosting

This folder is a Cloudflare Workers project. Use Node 24, Wrangler 4 and a Cloudflare account with Workers and Durable Objects available. From this directory run

    node server/test.mjs
    npx wrangler@4 dev
    npx wrangler@4 deploy

The build copies only the public files listed in server/static.mjs. The Worker serves those assets on the same origin as the account and room API. It uses a SQLite-backed Durable Object with a single coordinator. No separate database setup or credentials in the browser are needed. The Worker uses WebSockets for races with an HTTP fallback. The desktop server uses HTTP and stores accounts in players.sqlite. Local accounts and cloud accounts are separate. Keep databases, environment files and deployment credentials private.

## Limits and data

This is for casual racing with friends. Online cars are non-contact, and progress comes from each client. The server checks room permissions, race timing and some movement bounds. Saves and game credits are not tamper-proof and have no real-money value. Online rooms are temporary and can close on server restart or deployment. Account data persists separately. Profile photos are cropped to 96 pixels before upload. No email recovery is configured. Keep your login and wait for the Saved indicator before closing the game. Simultaneous save conflicts require a reload.

See [asset credits](CREDITS.txt) and [license](LICENSE).

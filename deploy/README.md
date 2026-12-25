# Multiplayer Deployment (`deploy/`)

Live server IP addresses, pinned public keys (`deploy/snow.pub`), and signing secrets (`.env.signing`) are intentionally excluded from this public repository.

## Setup

1. Generate a fresh ECDSA signing keypair and server pin:
   ```sh
   node deploy/keygen.mjs
   ```
   Move `.env.signing` to your server securely (`chmod 600`), and keep `deploy/snow.pub` locally when building online releases. (`.env.*` is gitignored — never commit `.env.signing`.)

2. Set your WebSocket endpoint and build the online bundle:
   ```sh
   SNOW_ENDPOINT="wss://snow.example.com/connect" npm run release
   ```
   This builds `dist/云谷雪球大战-联机版.html`, `dist/服务器管理端.html`, and the server/LAN bundles via `deploy/bundle.mjs`.

3. Replace `snow.example.com` in `deploy/*.caddy` and `deploy/launcher.mjs` with your own domain before running Caddy / systemd (`deploy/yungu-snowball.service`).

> For offline single-player play, no keys or server setup are needed — just run `npm run build` and open `dist/index.html`.

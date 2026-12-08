# Game Pool Hub

Party-game curator. A host screen shows a QR code; guests scan it, vote in real time on which game to play next, and the crowd favorite is launched automatically.

## Stack
- React + Vite (client)
- Node + Socket.io (server)

## Running locally
```bash
npm install
npm run dev        # client on :3000, server in watch mode
```

## Build & start
```bash
npm run build
npm start
```

Deploy config for Render is in `render.yaml`. Secrets (if any) are set as environment variables on the host, never committed.

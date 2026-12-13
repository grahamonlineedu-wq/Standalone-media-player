# ProPlayer v1.0

## Deploy
1. `npm i next-auth @auth/drizzle-adapter drizzle-orm hls.js`
2. Add env vars from .env.example to Vercel
3. `npx drizzle-kit push:sqlite` to init D1
4. Deploy

## Features
- Video + HLS streaming
- Download + offline cache
- Synced lyrics
- Real-time comments
- Google + Email auth
- CMD+K AI assistant

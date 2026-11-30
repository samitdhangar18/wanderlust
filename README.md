# Wanderlust

Wanderlust is an accommodation listing and review app built with Node.js, Express, MongoDB, Passport, Cloudinary, and Mapbox.

## Run locally

1. Install Node.js 26 and run `npm install`.
2. Copy `.env.example` to `.env` and fill in the MongoDB Atlas, session, Mapbox, and Cloudinary values.
3. Run `npm start` and open `http://localhost:8080`.

## Deploy to Vercel

This project uses `api/index.js` as its Vercel Function entry point. `vercel.json` routes app requests to that Express app and includes the EJS views and public assets in the function bundle. Vercel Functions use ephemeral filesystems, so uploaded listing images are stored in Cloudinary.

1. Import this repository into Vercel, or install the Vercel CLI and run `vercel` from the project root.
2. In the Vercel project settings, set these environment variables for Production (and Preview if needed):
   - `ATLASDB_URL` — MongoDB Atlas connection string. Allow Vercel's outbound database connections in the Atlas network access settings.
   - `SECRET` — a long, random session signing secret.
   - `CLOUD_NAME`, `CLOUD_API_KEY`, and `CLOUD_API_SECRET` — Cloudinary credentials for listing image uploads.
   - `MAP_TOKEN` — Mapbox token for location geocoding and map display.
3. Deploy. The project has no separate build step; Vercel installs dependencies from `package-lock.json` and runs the function.

The production app requires `SECRET` (or `SESSION_SECRET`) and `ATLASDB_URL`; do not use the local development fallback for production. Keep credentials in Vercel's environment variable settings and out of Git.

# Render and Vercel deployment

The Express API and the Vite frontend can be deployed as separate services. The frontend calls the API using `VITE_API_URL`; the browser never receives MongoDB credentials or `SESSION_SECRET`.

## 1. Deploy the backend to Render

Create a Render Web Service from this repository, using the repository root as the service root.

- **Build command:** `npm ci && npm run build`
- **Start command:** `npm start`
- **Health check path:** `/api/health`
- **Environment:** `NODE_ENV=production`

The build produces `dist`, which the existing Express server serves as its static fallback. Vercel remains the frontend deployment. Render provides `PORT`; do not hardcode a port or add a frontend URL to it.

Set these Render environment variables:

| Variable | Value |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string for the production database. Store it only in Render's environment settings. Production startup fails rather than falling back to the local JSON file if this is missing or MongoDB cannot initialize. |
| `SESSION_SECRET` | Stable, high-entropy secret of at least 32 characters. Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` and keep it in Render. Do not rotate it casually; doing so invalidates existing signed sessions. |
| `FRONTEND_ORIGINS` | Exact browser origins allowed to call the API, comma-separated if needed, e.g. `https://your-site.vercel.app,https://www.example.com`. Do not include paths or use a wildcard. |
| `NODE_ENV` | `production` |
| `PORT` | Supplied by Render automatically. |

If MongoDB is hosted by MongoDB Atlas, configure its network access so the Render service can connect. Keep the database password and connection string out of the frontend and source control.

### Existing data and uploads

The application already supports MongoDB, but it does not migrate the current `data/hibir-erp.json` records into MongoDB. Starting with an empty MongoDB database may seed the application's built-in initial data; it will not import the current JSON file. Do not point production at an empty database expecting the existing JSON records to appear. A data migration is a separate task and requires explicit approval.

Images uploaded by the app are stored under `data/uploads` on the server filesystem. MongoDB does not persist those files. Render's ordinary filesystem is ephemeral, so uploaded images need a persistent disk mounted for that data path or a separately approved object-storage change if they must survive service replacement.

## 2. Connect the Vercel frontend

In the Vercel project's environment settings, add:

| Variable | Value |
| --- | --- |
| `VITE_API_URL` | The Render service's public origin, e.g. `https://your-service.onrender.com` (no `/api` suffix needed). |
| `VITE_GOOGLE_MAPS_API_KEY` | Set only if the Maps features are used. Restrict this browser key to the Vercel website origins and required Google APIs. |

`VITE_` variables are included in the public frontend build. Never put `MONGODB_URI`, `SESSION_SECRET`, or other server secrets in Vercel frontend variables. Set variables for each Vercel environment that needs them, then redeploy so Vite rebuilds with the new API URL.

The frontend API helpers also resolve server-upload URLs against `VITE_API_URL`, while preserving the relative paths stored in existing records.

## 3. CORS and verification

`FRONTEND_ORIGINS` on Render must exactly match the Vercel production origin and any custom domain you use. Add a preview origin only if you deliberately want that exact origin to access production data. The API accepts the required JSON and bearer-token headers and handles browser preflight requests; it does not enable credentialed cookies.

After both services deploy:

1. Open `https://your-service.onrender.com/api/health`; expect JSON with `status: "ok"` and `datastore: "mongodb"`.
2. Open the Vercel site and test customer registration and login. The browser's network requests should go to the Render origin under `/api/portal/register` and `/api/portal/login`.
3. Check Render logs for startup errors and verify that the configured production datastore is MongoDB.

`GEMINI_API_KEY` is not currently read by the application source. Configure it only if a future server-side feature actually uses it.

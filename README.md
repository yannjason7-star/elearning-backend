# E-Learning API

Express API for the E-Learning application.

## Run locally

```bash
npm install
npm run dev
```

## Environment variables

Configure these in the hosting provider (never commit real values):

- `SUPABASE_URL`: Supabase project URL.
- `SUPABASE_KEY`: Supabase server key used by this API.
- `JWT_SECRET`: long, random secret used to sign authentication tokens.
- `CLOUDINARY_CLOUD_NAME`: Cloudinary cloud name.
- `CLOUDINARY_API_KEY`: Cloudinary API key.
- `CLOUDINARY_API_SECRET`: Cloudinary API secret.
- `FRONTEND_URL`: exact public origin of the frontend, without a trailing slash.

## Deploy to Vercel

Import this repository as a separate Vercel project. Vercel detects the Express app from `server.js`; the app is exported for the Vercel runtime and can still be started locally with `npm start`.

Add all environment variables above to the Vercel project before using the API. Redeploy after changing environment variables.

## File uploads

Videos and cover images are uploaded directly from the browser to Cloudinary using signed parameters returned by `POST /api/uploads/signature`. The API never proxies large files through a Vercel Function. Only authenticated administrators can request signatures or create course content.

## Security notes

Administrative endpoints verify both the JWT and the `admin` role on the server. Frontend route visibility is not treated as an authorization boundary.

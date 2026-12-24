# WOW

Work-from-home internships for students. Next.js website (`web`) and Express + MongoDB API (`api`).

## Run locally
    npm install
    npm run dev            # database, API on 4000, website on http://localhost:3100
    npm run create-admin   # makes the login for /admin
    npm test

`npm run dev` expects MongoDB on 127.0.0.1:27017, or a local copy in `.mongodb`.

## Deploy on Vercel
1. Import the repository and set **Root Directory** to `web`.
2. Add the environment variable `MONGODB_URI` (for example from MongoDB Atlas).
3. If you use your own domain, set `WEB_ORIGIN` to it, such as `https://example.com`.
4. Run `npm run setup-db`. It asks for the connection string, creates the collections and indexes, and makes your admin login.

On Vercel the API runs inside the website through `web/pages/api/[...path].js`.

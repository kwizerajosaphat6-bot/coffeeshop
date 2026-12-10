# Coffee Delicious

A full-stack Next.js app for the Coffee Delicious cafe in Kigali, Rwanda. The public website, admin portal, and JSON API run in one Vercel project; PostgreSQL data is stored in Neon. The API uses same-origin `/api/*` routes, so the browser does not need a separate backend URL or cross-origin configuration.

## Stack

- Next.js App Router, React, TypeScript, Tailwind CSS
- Vercel Node.js functions for the API
- Neon PostgreSQL with Drizzle ORM and a pooled Neon connection
- HTTP-only, signed admin session cookies

## Run locally

1. Install Node.js 22 or newer and run `npm install`.
2. Create a Neon project and copy its **pooled** connection string (the hostname contains `-pooler`).
3. Copy `.env.example` to `.env.local`; set `DATABASE_URL`, a random `SESSION_SECRET` of at least 32 characters, and a private `ADMIN_EMAIL` / `ADMIN_PASSWORD` (12+ characters).
4. Create the tables, then insert the initial menu and admin:

   ```sh
   npm run db:migrate
   npm run db:seed
   ```

5. Start the website with `npm run dev`. Open `/` for the public site and `/admin/login` for the staff portal. The health endpoint is `/api/health`.

The seed command creates the first admin only once; it never resets an existing admin password. Menu, inventory, and starter staff rows are seeded only when their tables are empty. Orders are pay-at-counter orders; this app does not collect card data or claim to process payments.

## Deploy on Vercel Hobby + Neon Free

1. Push this repository to GitHub and import it into Vercel as a **Next.js** project. Keep the project root at the repository root; the frontend and API are deployed together.
2. Create the Neon database in a region close to the Vercel function region. Use the pooled connection string for the app.
3. Add these Vercel environment variables for **Production**, **Preview**, and **Development**:
   - `DATABASE_URL` — Neon pooled Postgres URL, including `sslmode=require`.
   - `SESSION_SECRET` — a unique random value of at least 32 characters.
4. Before the first deployment, set `DATABASE_URL` locally to the production Neon URL, then run `npm run db:push` and `npm run db:seed` once. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the local environment for the seed command; these seed-only values do not need to be deployed.
5. Redeploy after setting Vercel environment variables. Every subsequent push to the connected production branch deploys the app; pull requests receive Vercel preview deployments.
6. Verify `/api/health`, place a test order from `/menu`, and sign in at `/admin/login`.

Keep all database and signing secrets server-side: do not prefix them with `NEXT_PUBLIC_`, commit `.env.local`, or put connection strings in source control. The Hobby / Free plans have usage and compute limits that can change; confirm current quotas in the Vercel and Neon dashboards.

## Database changes

`src/db/schema.ts` is the source of truth. Use `npm run db:generate` to create a migration for a schema change, review and commit the generated SQL and metadata, then apply it using `npm run db:migrate`. `npm run db:push` is available for local prototyping; use reviewed migrations for production changes.

## API

| Route | Access | Purpose |
|---|---|---|
| `GET /api/health` | Public | Database connectivity check |
| `GET /api/products`, `GET /api/categories`, `GET /api/staff` | Public | Menu, category and public staff data |
| `POST /api/orders`, `POST /api/reservations`, `POST /api/messages` | Public | Customer checkout, table request and contact form |
| `/api/auth/login`, `/api/auth/logout`, `GET /api/auth/session` | Public / session | Admin sign-in and session |
| `/api/stats`, `/api/orders`, `/api/products`, `/api/customers`, `/api/staff`, `/api/inventory`, `/api/reservations`, `/api/messages` | Admin | Dashboard and staff CRUD operations |

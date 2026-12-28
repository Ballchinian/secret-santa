# Secret Santa

A Secret Santa where a code is all you need. No email, no password.

- Create an exchange and send people the link. The link is both the invite and the event page.
- Everyone gets a **Santa key** (five words) the first time they create or join. It lives in a cookie, and you can copy it, scan it as a QR code, or save it to your passwords to use it on another device.
- The organiser's changes apply straight away. Anyone else's change becomes a vote that passes when the organiser approves it or more than half the group says yes.
- The draw always succeeds. Private "I'd rather not draw" lists are kept whenever possible.
- Exchanges are deleted 30 days after their date, and unused accounts after 400 days.

## Running it locally

You need Node 24 and Postgres.

1. Start a Postgres, for example with Docker:

   ```
   docker run -d --name santa-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=secret_santa -p 5433:5432 postgres:17-alpine
   ```

2. Copy `.env.example` to `.env`, and change `DATABASE_URL` if your Postgres is elsewhere.
3. Install and run:

   ```
   npm install
   npm run dev
   ```

   The site is on http://localhost:5173, and the API runs on port 8787 behind it. The tables are created on start.

| Command | What it does |
|---|---|
| `npm run dev` | Vite and the API together, both reloading on change |
| `npm test` | Unit tests for the draw and the voting rules |
| `npm run lint` | Oxlint |
| `npm run build` | Type-check and build the site into `dist/` |
| `npm start` | Serve `dist/` and the API from one Node process |

## Deploying to Railway

1. Create a project with the **Postgres** plugin and one service from this repository.
2. On the service, add the variable `DATABASE_URL` referencing the Postgres plugin's `DATABASE_URL`.
3. Build command `npm run build`, start command `npm start`.

Every push to `main` redeploys.

The site and the API are served from the same domain. That way the key cookie is set by the server and survives Safari's 7-day storage wipe.

## Layout

```
server/   Hono API, Postgres schema, draw and voting rules
shared/   Types and rules used by both the server and the site
src/      React site: pages/ for screens, ui/ for the components only this site has
```

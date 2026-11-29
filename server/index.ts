import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { csrf } from 'hono/csrf';
import { HTTPException } from 'hono/http-exception';
import { secureHeaders } from 'hono/secure-headers';
import { ZodError } from 'zod';
import { migrate, purgeOldData } from './db.ts';
import { identify, type Env } from './identity.ts';
import { eventRoutes } from './routes/events.ts';
import { hubRoutes } from './routes/hub.ts';
import { keyRoutes } from './routes/key.ts';
import { voteRoutes } from './routes/votes.ts';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const api = new Hono<Env>()
    .use(csrf(), identify)
    .route('/', keyRoutes)
    .route('/', hubRoutes)
    .route('/', eventRoutes)
    .route('/', voteRoutes)
    .all('*', (c) => c.json({ error: 'Not found' }, 404));

const app = new Hono()
    .use(secureHeaders({
        contentSecurityPolicy: {
            defaultSrc: ["'self'"],
            imgSrc: ["'self'", 'data:'],
            styleSrc: ["'self'", "'unsafe-inline'"],
            frameAncestors: ["'none'"],
            baseUri: ["'self'"],
            formAction: ["'self'"],
        },
    }))
    .route('/api', api)
    .use(serveStatic({ root: './dist' }))
    .get('*', serveStatic({ path: './dist/index.html' }));

app.onError((error, c) => {
    if (error instanceof HTTPException) return c.json({ error: error.message }, error.status);
    if (error instanceof ZodError) return c.json({ error: error.issues[0]?.message ?? 'Please check the form.' }, 400);
    if (error instanceof SyntaxError) return c.json({ error: 'The request was not valid JSON.' }, 400);
    console.error(error);
    return c.json({ error: 'Something went wrong. Please try again.' }, 500);
});

await migrate();
await purgeOldData();
setInterval(purgeOldData, ONE_DAY_MS);

const port = Number(process.env.PORT ?? 8787);
serve({ fetch: app.fetch, port }, () => console.log(`Secret Santa is listening on port ${port}`));

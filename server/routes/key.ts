import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { z } from 'zod';
import { sql } from '../db.ts';
import { findUserId, hashKey, makeKey, normaliseKey, rememberKey, requireUser, type Env } from '../identity.ts';
import { recordMiss, refuseIfGuessing } from '../rateLimit.ts';

async function mergeInto(targetId: string, currentId: string) {
    await sql`
        update members set user_id = ${targetId}
        where user_id = ${currentId}
        and event_id not in (select event_id from members where user_id = ${targetId})`;
    await sql`delete from users where id = ${currentId} and not exists (select 1 from members where user_id = ${currentId})`;
}

export const keyRoutes = new Hono<Env>()
    .get('/key', (c) => c.json({ key: c.get('key') }))

    .post('/key/use', async (c) => {
        refuseIfGuessing(c);
        const key = normaliseKey(z.object({ key: z.string().max(200) }).parse(await c.req.json()).key);
        const targetId = await findUserId(key);
        if (!targetId) {
            recordMiss(c);
            throw new HTTPException(404, { message: "That key doesn't match anyone. Check the five words and try again." });
        }

        const currentId = c.get('userId');
        if (currentId && currentId !== targetId) await mergeInto(targetId, currentId);
        rememberKey(c, key);
        return c.json({ key });
    })

    .post('/key/new', async (c) => {
        const userId = requireUser(c);
        const key = makeKey();
        await sql`update users set key_hash = ${hashKey(key)} where id = ${userId}`;
        rememberKey(c, key);
        return c.json({ key });
    });

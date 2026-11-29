import { createHash, randomInt } from 'node:crypto';
import type { Context } from 'hono';
import { getCookie, setCookie } from 'hono/cookie';
import { createMiddleware } from 'hono/factory';
import { HTTPException } from 'hono/http-exception';
import { sql } from './db.ts';
import { WORDS } from './words.ts';

export type Env = { Variables: { userId: string | null; key: string | null } };

const COOKIE = 'santa_key';
const FOUR_HUNDRED_DAYS = 400 * 24 * 60 * 60;

export function makeKey() {
    return Array.from({ length: 5 }, () => WORDS[randomInt(WORDS.length)]).join('-');
}

export function normaliseKey(typed: string) {
    return typed.toLowerCase().match(/[a-z]+/g)?.join('-') ?? '';
}

export function hashKey(key: string) {
    return createHash('sha256').update(key).digest('hex');
}

export function rememberKey(c: Context<Env>, key: string) {
    setCookie(c, COOKIE, key, { httpOnly: true, secure: true, sameSite: 'Lax', path: '/', maxAge: FOUR_HUNDRED_DAYS });
    c.set('key', key);
}

export async function findUserId(key: string) {
    const [user] = await sql<{ id: string }[]>`select id from users where key_hash = ${hashKey(key)}`;
    return user?.id ?? null;
}

export const identify = createMiddleware<Env>(async (c, next) => {
    const key = getCookie(c, COOKIE);
    const userId = key ? await findUserId(key) : null;
    c.set('userId', userId);
    c.set('key', null);
    if (key && userId) {
        rememberKey(c, key);
        await sql`update users set last_seen = current_date where id = ${userId} and last_seen < current_date`;
    }
    await next();
});

export function requireUser(c: Context<Env>) {
    const userId = c.get('userId');
    if (!userId) throw new HTTPException(401, { message: 'You need a Santa key first.' });
    return userId;
}

export async function ensureUser(c: Context<Env>) {
    const existing = c.get('userId');
    if (existing) return existing;

    const key = makeKey();
    const [user] = await sql<{ id: string }[]>`insert into users (key_hash) values (${hashKey(key)}) returning id`;
    c.set('userId', user.id);
    rememberKey(c, key);
    return user.id;
}

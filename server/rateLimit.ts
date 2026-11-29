import type { Context } from 'hono';
import { getConnInfo } from '@hono/node-server/conninfo';
import { HTTPException } from 'hono/http-exception';

const MISSES_PER_MINUTE = 10;

let misses = new Map<string, number>();
setInterval(() => { misses = new Map(); }, 60_000).unref();

function addressOf(c: Context) {
    return c.req.header('x-real-ip') ?? getConnInfo(c).remote.address ?? 'unknown';
}

export function refuseIfGuessing(c: Context) {
    if ((misses.get(addressOf(c)) ?? 0) >= MISSES_PER_MINUTE) {
        throw new HTTPException(429, { message: 'Too many tries. Please wait a minute.' });
    }
}

export function recordMiss(c: Context) {
    const address = addressOf(c);
    misses.set(address, (misses.get(address) ?? 0) + 1);
}

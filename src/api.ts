const FALLBACK_ERROR = 'Something went wrong. Please try again.';

export async function api<T>(method: 'GET' | 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown): Promise<T> {
    const response = await fetch(`/api${path}`, {
        method,
        headers: body === undefined ? undefined : { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error ?? FALLBACK_ERROR);
    return data;
}

export function errorMessage(error: unknown) {
    return error instanceof Error ? error.message : FALLBACK_ERROR;
}

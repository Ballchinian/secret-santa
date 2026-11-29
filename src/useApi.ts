import { useCallback, useEffect, useState } from 'react';
import { api, errorMessage } from './api';

const POLL_MS = 10_000;

export function useApi<T>(path: string) {
    const [data, setData] = useState<T>();
    const [error, setError] = useState<string>();

    const refresh = useCallback(async () => {
        try {
            setData(await api<T>('GET', path));
            setError(undefined);
        } catch (failure) {
            setError(errorMessage(failure));
        }
    }, [path]);

    useEffect(() => {
        const refreshIfVisible = () => {
            if (document.visibilityState === 'visible') refresh();
        };

        refresh();
        const timer = setInterval(refreshIfVisible, POLL_MS);
        window.addEventListener('focus', refreshIfVisible);
        document.addEventListener('visibilitychange', refreshIfVisible);
        return () => {
            clearInterval(timer);
            window.removeEventListener('focus', refreshIfVisible);
            document.removeEventListener('visibilitychange', refreshIfVisible);
        };
    }, [refresh]);

    return { data, error, refresh };
}

export function useAction(afterwards?: () => Promise<void>) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string>();

    async function run(task: () => Promise<unknown>) {
        setBusy(true);
        setError(undefined);
        try {
            await task();
            await afterwards?.();
        } catch (failure) {
            setError(errorMessage(failure));
        } finally {
            setBusy(false);
        }
    }

    return { run, busy, error };
}

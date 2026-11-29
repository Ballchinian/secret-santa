import { useEffect, useState } from 'react';

// Chrome/Edge/Android-only event, not in TypeScript's built-in types
interface BeforeInstallPromptEvent extends Event {
    prompt(): Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function useInstallPrompt() {
    const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
    const [installed, setInstalled] = useState(
        window.matchMedia('(display-mode: standalone)').matches ||
        (navigator as any).standalone === true // iOS home-screen app
    );

    useEffect(() => {
        const onPrompt = (e: Event) => {
            e.preventDefault(); // stop the browser's own mini-banner so we can show ours
            setPromptEvent(e as BeforeInstallPromptEvent);
        };
        const onInstalled = () => { setInstalled(true); setPromptEvent(null); };

        window.addEventListener('beforeinstallprompt', onPrompt);
        window.addEventListener('appinstalled', onInstalled);
        return () => {
            window.removeEventListener('beforeinstallprompt', onPrompt);
            window.removeEventListener('appinstalled', onInstalled);
        };
    }, []);

    const install = async () => {
        if (!promptEvent) return;
        await promptEvent.prompt();
        setPromptEvent(null); // each event can only be used once
    };

    const isIOS =
        /iphone|ipad|ipod/i.test(navigator.userAgent) ||
        (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1); // iPadOS pretends to be a Mac

    return {
        canInstall: !!promptEvent && !installed,
        showIOSHint: isIOS && !installed,
        install,
    };
}
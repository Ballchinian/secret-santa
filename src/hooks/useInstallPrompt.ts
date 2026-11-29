import { useEffect, useState } from 'react';

interface InstallPromptEvent extends Event {
    prompt(): Promise<void>;
}

let savedPrompt: InstallPromptEvent | null = null;

window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    savedPrompt = event as InstallPromptEvent;
});

function isInstalled() {
    const isHomeScreenApp = (navigator as Navigator & { standalone?: boolean }).standalone === true;
    return window.matchMedia('(display-mode: standalone)').matches || isHomeScreenApp;
}

function isIOS() {
    const isIPad = navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1;
    return /iphone|ipad|ipod/i.test(navigator.userAgent) || isIPad;
}

export function useInstallPrompt() {
    const [prompt, setPrompt] = useState(savedPrompt);
    const [installed, setInstalled] = useState(isInstalled);

    useEffect(() => {
        const onPrompt = () => setPrompt(savedPrompt);
        const onInstalled = () => setInstalled(true);

        window.addEventListener('beforeinstallprompt', onPrompt);
        window.addEventListener('appinstalled', onInstalled);
        return () => {
            window.removeEventListener('beforeinstallprompt', onPrompt);
            window.removeEventListener('appinstalled', onInstalled);
        };
    }, []);

    async function install() {
        if (!prompt) return;
        await prompt.prompt();
        savedPrompt = null;
        setPrompt(null);
    }

    return {
        canInstall: Boolean(prompt) && !installed,
        showIOSHint: isIOS() && !installed,
        install,
    };
}

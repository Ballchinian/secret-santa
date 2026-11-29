export function readFlag(name: string) {
    try {
        return localStorage.getItem(name) === 'yes';
    } catch {
        return false;
    }
}

export function writeFlag(name: string) {
    try {
        localStorage.setItem(name, 'yes');
    } catch {
        return;
    }
}

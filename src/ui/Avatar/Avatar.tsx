import { cx } from '../cx';
import styles from './Avatar.module.css';

const COLORS = ['berry', 'gold', 'forest'];

function colorFor(name: string) {
    const total = [...name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
    return COLORS[total % COLORS.length];
}

export interface AvatarProps {
    name: string;
    className?: string;
}

export function Avatar({ name, className }: AvatarProps) {
    return (
        <span aria-hidden="true" data-color={colorFor(name)} className={cx(styles.avatar, className)}>
            {name.charAt(0).toUpperCase()}
        </span>
    );
}

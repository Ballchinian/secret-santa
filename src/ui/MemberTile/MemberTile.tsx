import type { ReactNode } from 'react';
import { Avatar } from '../Avatar/Avatar';
import { cx } from '../cx';
import styles from './MemberTile.module.css';

export interface MemberTileProps {
    name: string;
    role?: string;
    action?: ReactNode;
    className?: string;
}

export function MemberTile({ name, role, action, className }: MemberTileProps) {
    return (
        <div className={cx(styles.tile, className)}>
            <Avatar name={name} />
            <span className={styles.text}>
                <span className={styles.name}>{name}</span>
                {role && <span className={styles.role}>{role}</span>}
            </span>
            {action}
        </div>
    );
}

import { Icon } from '../Icon/Icon';
import { cx } from '../cx';
import styles from './Logo.module.css';

export function Logo({ className }: { className?: string }) {
    return (
        <span className={cx(styles.logo, className)}>
            <span className={styles.tile}>
                <Icon name="gift" size={18} />
            </span>
            <span className={styles.name}>Secret Santa</span>
        </span>
    );
}

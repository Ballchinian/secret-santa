import { cx } from '../cx';
import styles from './Divider.module.css';

export function Divider({ className }: { className?: string }) {
    return <hr className={cx(styles.divider, className)} />;
}

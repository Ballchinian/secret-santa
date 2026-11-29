import { useState, type ReactNode } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import { readFlag, writeFlag } from '../../storage';
import styles from './GiftBox.module.css';

type Stage = 'wrapped' | 'opening' | 'open';

export interface GiftBoxProps {
    storageKey: string;
    children: ReactNode;
}

export function GiftBox({ storageKey, children }: GiftBoxProps) {
    const [stage, setStage] = useState<Stage>(() => (readFlag(storageKey) ? 'open' : 'wrapped'));

    if (stage === 'open') return <div className={styles.revealed}>{children}</div>;

    return (
        <AriaButton
            className={styles.box}
            data-stage={stage}
            aria-label="Unwrap to see who you're buying for"
            onPress={() => {
                setStage('opening');
                writeFlag(storageKey);
            }}
        >
            <span className={styles.lid} onAnimationEnd={() => setStage('open')} />
            <span className={styles.body} />
            <span className={styles.hint}>Tap to unwrap</span>
        </AriaButton>
    );
}

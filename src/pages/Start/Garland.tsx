import styles from './Start.module.css';

const COLORS = ['var(--color-berry)', 'var(--color-gold)', 'var(--color-forest)'];

const BULBS = [0, 200, 400, 600].flatMap((x) => [
    { x: x + 50, y: 17 },
    { x: x + 100, y: 20 },
    { x: x + 150, y: 17 },
]);

function Garland({ flip = false, className }: { flip?: boolean, className?: string }) {
    return (
        <svg
            className={className}
            style={flip ? { transform: 'scaleX(-1)' } : undefined}
            viewBox="0 0 800 40"
            aria-hidden="true"
        >
            <path
                className={styles.wire}
                d="M0 8 Q100 32 200 8 Q300 32 400 8 Q500 32 600 8 Q700 32 800 8"
            />
            {BULBS.map(({ x, y }, i) => (
                <g key={i} className={styles.bulb} style={{ animationDelay: `${(i % 4) * 0.6}s` }}>
                    <rect x={x - 2} y={y} width="4" height="3" rx="1" className={styles.cap} />
                    <ellipse cx={x} cy={y + 8} rx="4" ry="6" style={{ fill: COLORS[i % 3] }} />
                </g>
            ))}
        </svg>
    );
}

export default Garland;

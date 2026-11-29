import styles from './Snow.module.css';

const FLAKES = Array.from({ length: 36 }, (_, i) => ({
    left: (i * 37) % 100,
    size: 3 + (i % 4),
    duration: 10 + ((i * 7) % 9),
    delay: -((i * 5) % 17),
}));

export function Snow() {
    return (
        <div className={styles.snow} aria-hidden="true">
            {FLAKES.map((flake, i) => (
                <span
                    key={i}
                    className={styles.flake}
                    style={{
                        left: `${flake.left}%`,
                        width: flake.size,
                        height: flake.size,
                        animationDuration: `${flake.duration}s`,
                        animationDelay: `${flake.delay}s`,
                    }}
                />
            ))}
        </div>
    );
}

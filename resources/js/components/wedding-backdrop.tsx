import type { CSSProperties } from 'react';

// Daftar kunci harus sama dengan WeddingRequest::ANIMATIONS.
export const animations = {
    none: 'Tanpa animasi',
    petals: 'Kelopak bunga sepatu',
    snow: 'Salju',
    leaves: 'Daun tertiup angin sepoi',
    stars: 'Bintang naik',
    lanterns: 'Lentera naik',
    fireflies: 'Kunang-kunang',
} as const;

// [jumlah, ukuran min, ukuran maks, durasi min (detik), durasi maks]
const settings: Record<string, [number, number, number, number, number]> = {
    petals: [24, 22, 38, 10, 18],
    snow: [70, 3, 10, 8, 17],
    leaves: [24, 14, 26, 6, 11],
    stars: [32, 12, 26, 12, 22],
    lanterns: [18, 11, 22, 16, 28],
    fireflies: [36, 4, 8, 3, 7],
};

/** Angka acak semu 0..1 yang selalu sama untuk masukan yang sama. */
function random(i: number, salt: number) {
    const x = Math.sin((i + 1) * 12.9898 + salt * 78.233) * 43758.5453;

    return x - Math.floor(x);
}

/** Urutan 0..count-1 yang diacak. */
function shuffled(count: number, salt: number) {
    return Array.from({ length: count }, (_, i) => i).sort(
        (a, b) => random(a, salt) - random(b, salt),
    );
}

/**
 * Partikel disebar merata tetapi acak: tiap partikel mendapat jalur mendatar
 * sendiri, sedangkan giliran tingginya diacak terpisah agar tidak berbaris.
 */
function particles(animation: string) {
    const [count, minSize, maxSize, minTime, maxTime] = settings[animation];
    const order = shuffled(count, 1);
    const columns = 5;
    const rows = Math.ceil(count / columns);

    return Array.from({ length: count }, (_, i) => {
        const duration = minTime + random(i, 2) * (maxTime - minTime);
        const size = minSize + random(i, 3) * (maxSize - minSize);
        const drift = (salt: number) =>
            `${Math.round(random(i, salt) * 120 - 60)}px`;
        const floating = animation === 'leaves' || animation === 'fireflies';

        return {
            left: floating
                ? `${(((i % columns) + random(i, 4)) / columns) * 100}%`
                : `${((i + random(i, 4)) / count) * 100}%`,
            '--top': `${((Math.floor(i / columns) + random(i, 5)) / rows) * 100}%`,
            '--duration': `${duration.toFixed(1)}s`,
            '--delay': `-${(((order[i] + random(i, 6)) / count) * duration).toFixed(1)}s`,
            '--size': `${size.toFixed(1)}px`,
            '--opacity': (0.65 + random(i, 7) * 0.35).toFixed(2),
            '--x1': drift(8),
            '--y1': drift(9),
            '--x2': drift(10),
            '--y2': drift(11),
        } as CSSProperties;
    });
}

/** Kelopak bunga sepatu: pangkal sempit, ujung lebar bergelombang, berurat. */
function Petal() {
    return (
        <svg viewBox="0 0 100 100" className="size-full">
            <path
                d="M50 98C40 82 7 66 4 40 2 20 17 8 31 13 37 2 52 1 59 11 70 1 91 9 93 27 101 37 95 52 88 60 78 73 59 84 50 98Z"
                style={{
                    fill: 'color-mix(in srgb, var(--accent) 50%, white)',
                }}
            />
            <path
                d="M50 94C47 70 37 48 22 30M50 94C52 66 50 40 47 18M50 94C55 70 64 46 77 26"
                fill="none"
                strokeWidth="2.5"
                strokeLinecap="round"
                style={{ stroke: 'var(--accent)', opacity: 0.45 }}
            />
            <path
                d="M50 98C43 87 38 80 37 72 45 77 55 77 63 72 61 82 55 90 50 98Z"
                style={{ fill: 'var(--accent)', opacity: 0.7 }}
            />
        </svg>
    );
}

export function WeddingBackdrop({
    animation,
    className,
}: {
    animation: string;
    className: string;
}) {
    if (!(animation in settings)) {
        return null;
    }

    return (
        <div
            aria-hidden
            className={`wedding-fx wedding-fx-${animation} pointer-events-none overflow-hidden ${className}`}
        >
            {particles(animation).map((style, i) => (
                <span key={i} style={style}>
                    <i>{animation === 'petals' && <Petal />}</i>
                </span>
            ))}
        </div>
    );
}

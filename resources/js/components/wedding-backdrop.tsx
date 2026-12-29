import type { CSSProperties } from 'react';

// Daftar kunci harus sama dengan WeddingRequest::ANIMATIONS.
export const animations = {
    none: 'Tanpa animasi',
    petals: 'Kelopak bunga',
    snow: 'Salju',
    leaves: 'Daun tertiup angin sepoi',
    stars: 'Bintang naik',
    lanterns: 'Lentera naik',
    fireflies: 'Kunang-kunang',
} as const;

/**
 * Partikel hanya turun, naik, atau berkelip: tidak membesar dan tidak melintas
 * ke samping. Posisi dihitung dari nomor urut agar tetap sama tiap render.
 */
export function WeddingBackdrop({
    animation,
    className,
}: {
    animation: string;
    className: string;
}) {
    if (animation === 'none' || !(animation in animations)) {
        return null;
    }

    const count = animation === 'lanterns' ? 9 : 18;

    return (
        <div
            aria-hidden
            className={`wedding-fx wedding-fx-${animation} pointer-events-none overflow-hidden ${className}`}
        >
            {Array.from({ length: count }, (_, i) => (
                <span
                    key={i}
                    style={
                        {
                            left: `${(i * 37 + 5) % 100}%`,
                            '--top': `${(i * 53 + 7) % 100}%`,
                            '--duration': `${11 + ((i * 7) % 10)}s`,
                            '--delay': `-${(i * 29) % 21}s`,
                            '--size': `${8 + ((i * 5) % 7)}px`,
                        } as CSSProperties
                    }
                >
                    <i />
                </span>
            ))}
        </div>
    );
}

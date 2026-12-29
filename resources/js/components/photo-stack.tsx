import { useEffect, useRef } from 'react';

// Posisi akhir tiap kartu saat tumpukan terbuka: [geser x, geser y, putar].
const spread = [
    [-70, 10, -12],
    [70, 10, 12],
    [0, -8, 0],
];

/** Tumpukan foto yang membuka seiring tamu scroll. */
export function PhotoStack({ photos }: { photos: string[] }) {
    const container = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const element = container.current;

        if (
            !element ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }

        let cancelled = false;
        let cleanup = () => {};

        // Dimuat belakangan: hanya halaman dengan galeri yang mengunduhnya.
        void import('animejs').then(({ animate, onScroll }) => {
            if (cancelled) {
                return;
            }

            const running = Array.from(element.children).map((card, i) => {
                const [x, y, rotate] = spread[i];

                return animate(card, {
                    x: [0, x],
                    y: [0, y],
                    rotate: [rotate / 4, rotate],
                    ease: 'linear',
                    autoplay: onScroll({
                        target: element,
                        enter: 'bottom top',
                        leave: 'center center',
                        sync: true,
                    }),
                });
            });

            cleanup = () => running.forEach((animation) => animation.revert());
        });

        return () => {
            cancelled = true;
            cleanup();
        };
    }, []);

    return (
        <div ref={container} aria-hidden className="relative mx-auto h-56">
            {photos.slice(0, 3).map((url) => (
                <img
                    key={url}
                    src={url}
                    alt=""
                    loading="lazy"
                    className="absolute top-4 left-[calc(50%-4.5rem)] h-48 w-36 rounded-lg border-4 border-white bg-stone-100 object-cover shadow-md"
                />
            ))}
        </div>
    );
}

import { Head, usePoll } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { WeddingBackdrop } from '@/components/wedding-backdrop';
import { themeStyle } from '@/lib/wedding-themes';

type Arrival = { key: string; at: number; name: string };

export default function Display({
    title,
    theme,
    animation,
    coverUrl,
    coverPosition,
    arrivals,
}: {
    title: string;
    theme: string;
    animation: string;
    coverUrl: string | null;
    coverPosition: string;
    arrivals: Arrival[];
}) {
    usePoll(3000, { only: ['arrivals'] }, { keepAlive: true });

    const known = useRef<{ keys: Set<string>; since: number } | null>(null);
    const [queue, setQueue] = useState<Arrival[]>([]);
    const [fullscreen, setFullscreen] = useState(false);
    const current = queue.at(0);

    useEffect(() => {
        // Tamu yang sudah hadir saat layar dibuka tidak disambut ulang.
        if (known.current === null) {
            known.current = {
                keys: new Set(arrivals.map((arrival) => arrival.key)),
                since: arrivals[0]?.at ?? 0,
            };

            return;
        }

        const { keys, since } = known.current;
        const fresh = arrivals
            .filter((item) => item.at >= since && !keys.has(item.key))
            .reverse();

        if (fresh.length > 0) {
            fresh.forEach((item) => keys.add(item.key));
            setQueue((waiting) => [...waiting, ...fresh]);
        }
    }, [arrivals]);

    // Antrean panjang ditampilkan lebih cepat agar tidak tertinggal.
    const duration = queue.length > 3 ? 3000 : 6000;
    const durationRef = useRef(duration);
    durationRef.current = duration;

    useEffect(() => {
        if (!current) {
            return;
        }

        const timer = window.setTimeout(
            () => setQueue((waiting) => waiting.slice(1)),
            durationRef.current,
        );

        return () => window.clearTimeout(timer);
    }, [current]);

    useEffect(() => {
        const sync = () => setFullscreen(document.fullscreenElement !== null);
        // Mencegah layar laptop tidur; tidak semua browser mendukung.
        const awake = () => {
            if (document.visibilityState === 'visible') {
                void navigator.wakeLock?.request('screen').catch(() => {});
            }
        };

        awake();
        document.addEventListener('fullscreenchange', sync);
        document.addEventListener('visibilitychange', awake);

        return () => {
            document.removeEventListener('fullscreenchange', sync);
            document.removeEventListener('visibilitychange', awake);
        };
    }, []);

    return (
        <>
            <Head title={`Layar sambutan ${title}`} />

            <main
                style={themeStyle(theme)}
                className="relative isolate flex h-svh overflow-hidden bg-(--soft) text-center text-slate-800"
            >
                <WeddingBackdrop
                    animation={animation}
                    className="absolute inset-0 -z-10"
                />

                {coverUrl && (
                    <img
                        src={coverUrl}
                        alt=""
                        className="hidden h-full w-2/5 object-cover md:block"
                        style={{ objectPosition: coverPosition }}
                    />
                )}

                <div
                    role="status"
                    className="flex flex-1 flex-col items-center justify-center gap-[3vh] p-[4vw]"
                >
                    <p className="text-[clamp(1.5rem,3.5vw,4rem)] tracking-widest text-(--accent) uppercase">
                        Selamat datang
                    </p>
                    <p
                        key={current?.key}
                        className="animate-in font-serif text-[clamp(2.5rem,6vw,7rem)] leading-tight break-words text-(--accent) duration-700 fade-in slide-in-from-bottom-4"
                    >
                        {current ? current.name : title}
                    </p>
                    <p className="text-[clamp(1rem,2vw,2.25rem)]">
                        {current
                            ? `Terima kasih telah hadir di acara ${title}`
                            : 'Silakan tunjukkan QR undangan Anda'}
                    </p>
                </div>

                {!fullscreen && (
                    <button
                        type="button"
                        onClick={() =>
                            void document.documentElement.requestFullscreen?.()
                        }
                        className="absolute right-4 bottom-4 rounded-full bg-(--accent) px-5 py-2 text-sm text-white shadow-md"
                    >
                        Layar penuh
                    </button>
                )}
            </main>
        </>
    );
}

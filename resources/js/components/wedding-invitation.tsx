import { Head } from '@inertiajs/react';
import { Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast, Toaster } from 'sonner';
import { PhotoStack } from '@/components/photo-stack';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { WeddingBackdrop } from '@/components/wedding-backdrop';
import { WeddingGallery } from '@/components/wedding-gallery';
import { weddingAudioTracks } from '@/lib/wedding-audio';
import { themeStyle } from '@/lib/wedding-themes';

type Session = {
    title: string;
    at: string;
    place: string | null;
    address: string | null;
    coordinates: string | null;
};

export type WeddingData = {
    bride_name: string;
    bride_parents: string | null;
    groom_name: string;
    groom_parents: string | null;
    timezone: string;
    sessions: Session[];
    cover_url: string | null;
    theme: string;
    cover_position: string;
    animation: string;
    audio_track: string | null;
    photos: string[];
};

type Guest = { name: string; companions: number; code: string };

const card = 'rounded-3xl border border-(--line) bg-white/80 p-6 shadow-sm';

function copy(text: string) {
    // Clipboard hanya tersedia di HTTPS atau localhost.
    if (navigator.clipboard) {
        void navigator.clipboard
            .writeText(text)
            .then(() => toast.success('Koordinat disalin.'))
            .catch(() => window.prompt('Salin koordinat:', text));
    } else {
        window.prompt('Salin koordinat:', text);
    }
}

function SessionCard({
    session,
    timezone,
}: {
    session: Session;
    timezone: string;
}) {
    const at = new Date(session.at);
    const point = session.coordinates?.replaceAll(' ', '');
    const search = encodeURIComponent(
        [session.place, session.address].filter(Boolean).join(', '),
    );

    return (
        <section className={`${card} space-y-3`}>
            <h2 className="font-serif text-2xl text-(--accent)">
                {session.title}
            </h2>
            <p>
                {at.toLocaleDateString('id-ID', { dateStyle: 'full' })}
                <br />
                Pukul{' '}
                {at.toLocaleTimeString('id-ID', {
                    timeStyle: 'short',
                })}{' '}
                {timezone}
            </p>
            <p>
                <span className="block font-semibold">{session.place}</span>
                <span className="text-sm text-slate-600">
                    {session.address}
                </span>
            </p>

            {point && (
                <iframe
                    title={`Peta ${session.title}`}
                    src={`https://maps.google.com/maps?q=${point}&z=16&output=embed`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-56 w-full rounded-2xl border-0 bg-stone-100"
                />
            )}

            <div className="flex flex-wrap justify-center gap-2">
                <Button
                    asChild
                    className="bg-(--accent) text-white hover:bg-(--accent) hover:opacity-90"
                >
                    <a
                        href={
                            point
                                ? `https://www.google.com/maps/dir/?api=1&destination=${point}`
                                : `https://www.google.com/maps/search/?api=1&query=${search}`
                        }
                        target="_blank"
                        rel="noreferrer"
                    >
                        {point ? 'Petunjuk arah' : 'Cari di Maps'}
                    </a>
                </Button>
                {point && (
                    <Button
                        variant="outline"
                        className="border-(--line) bg-white text-(--accent)"
                        onClick={() => copy(point)}
                    >
                        Salin koordinat
                    </Button>
                )}
            </div>
        </section>
    );
}

export function WeddingInvitation({
    wedding,
    guest,
    qr,
}: {
    wedding: WeddingData;
    guest: Guest;
    qr: string;
}) {
    const [coverFailed, setCoverFailed] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [audioPlaying, setAudioPlaying] = useState(false);
    const audioRef = useRef<HTMLAudioElement>(null);
    // Di Android, bilah alamat di atas menyembunyikan diri saat di-scroll.
    // Foto yang dipaku ke bawah layar tidak ikut bergeser; iPhone sebaliknya.
    const [anchor] = useState(() =>
        /Android/i.test(navigator.userAgent) ? 'bottom-0' : 'top-0',
    );
    const couple = `${wedding.groom_name} & ${wedding.bride_name}`;
    const cover = coverFailed ? null : wedding.cover_url;
    const audioTrack = weddingAudioTracks.find(
        (track) => track.id === wedding.audio_track,
    );

    useEffect(() => {
        const check = () =>
            setScrolled(window.scrollY > window.innerHeight / 2);
        check();
        window.addEventListener('scroll', check, { passive: true });

        return () => window.removeEventListener('scroll', check);
    }, []);

    useEffect(() => {
        const audio = audioRef.current;
        if (audio) {
            void audio.play().catch(() => setAudioPlaying(false));
        }
    }, [wedding.audio_track]);
    const code = (
        <>
            <img
                src={qr}
                alt="Kode QR undangan"
                className="mx-auto w-full max-w-70"
            />
            <p className="font-mono text-2xl tracking-widest">{guest.code}</p>
        </>
    );

    return (
        <>
            <Head title={`Pernikahan ${couple}`} />
            <Toaster position="top-center" />

            <main
                style={themeStyle(wedding.theme)}
                className="relative isolate min-h-screen bg-(--soft) pb-28 text-center text-slate-800"
            >
                {audioTrack && (
                    <>
                        <audio
                            ref={audioRef}
                            src={audioTrack.src}
                            loop
                            preload="none"
                            onPlay={() => setAudioPlaying(true)}
                            onPause={() => setAudioPlaying(false)}
                        />
                        <button
                            type="button"
                            aria-label={
                                audioPlaying
                                    ? 'Matikan musik undangan'
                                    : 'Nyalakan musik undangan'
                            }
                            title={
                                audioPlaying
                                    ? 'Matikan musik undangan'
                                    : 'Nyalakan musik undangan'
                            }
                            onClick={() => {
                                const audio = audioRef.current;
                                if (!audio) return;

                                if (audio.paused) {
                                    void audio
                                        .play()
                                        .catch(() => setAudioPlaying(false));
                                } else {
                                    audio.pause();
                                }
                            }}
                            className="fixed right-4 bottom-4 z-50 flex size-10 items-center justify-center rounded-full border border-white/60 bg-white/85 text-slate-700 shadow-md backdrop-blur transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)"
                        >
                            {audioPlaying ? (
                                <Volume2 aria-hidden className="size-4" />
                            ) : (
                                <VolumeX aria-hidden className="size-4" />
                            )}
                        </button>
                    </>
                )}

                {cover && (
                    <>
                        {/* Elemen fixed dipakai karena background-attachment tidak jalan di iPhone. */}
                        <img
                            src={cover}
                            alt={couple}
                            onError={() => setCoverFailed(true)}
                            className={`fixed inset-x-0 ${anchor} -z-10 h-lvh w-full object-cover`}
                            style={{ objectPosition: wedding.cover_position }}
                        />
                        <div className="flex h-svh items-end justify-center pb-6">
                            <span
                                aria-hidden
                                className="size-4 rotate-45 animate-pulse border-r-2 border-b-2 border-white drop-shadow-[0_0_3px_black] motion-reduce:animate-none"
                            />
                        </div>
                    </>
                )}

                <WeddingBackdrop
                    animation={wedding.animation}
                    className="fixed inset-x-0 top-0 -z-10 h-lvh"
                />

                <div className="mx-auto max-w-md space-y-5 p-4">
                    <header className={`${card} space-y-2`}>
                        <p className="text-sm tracking-[0.3em] text-(--accent) uppercase">
                            Pernikahan
                        </p>
                        <h1 className="font-serif text-4xl text-(--accent)">
                            {couple}
                        </h1>
                    </header>

                    <p className={`${card} space-y-1`}>
                        <span className="block text-sm">
                            Kepada Yth. Bapak/Ibu/Saudara/i
                        </span>
                        <span className="block text-2xl font-semibold">
                            {guest.name}
                        </span>
                        {guest.companions > 0 && (
                            <span className="block text-sm">
                                beserta {guest.companions} pendamping
                            </span>
                        )}
                        <span className="block pt-2 text-sm text-slate-600">
                            Dengan penuh kebahagiaan, kami mengundang Anda untuk
                            hadir dan memberikan doa restu.
                        </span>
                    </p>

                    <section className={`${card} space-y-2`}>
                        {code}
                        <p className="text-sm text-slate-500">
                            Tunjukkan QR atau kode ini saat datang. Simpan
                            tangkapan layar untuk berjaga-jaga.
                        </p>
                    </section>

                    <section className={`${card} space-y-4`}>
                        {[
                            [
                                wedding.groom_name,
                                wedding.groom_parents,
                                'Putra dari',
                            ],
                            [
                                wedding.bride_name,
                                wedding.bride_parents,
                                'Putri dari',
                            ],
                        ].map(([name, parents, label], i) => (
                            <p key={i}>
                                <span className="block font-serif text-2xl text-(--accent)">
                                    {name}
                                </span>
                                {parents && (
                                    <span className="text-sm text-slate-600">
                                        {label} {parents}
                                    </span>
                                )}
                            </p>
                        ))}
                    </section>

                    {wedding.sessions.map((session) => (
                        <SessionCard
                            key={session.title}
                            session={session}
                            timezone={wedding.timezone}
                        />
                    ))}

                    {wedding.photos.length > 0 && (
                        <section className={`${card} space-y-4`}>
                            <h2 className="font-serif text-2xl text-(--accent)">
                                Galeri
                            </h2>
                            {wedding.photos.length > 1 && (
                                <PhotoStack photos={wedding.photos} />
                            )}
                            <WeddingGallery photos={wedding.photos} />
                        </section>
                    )}

                    <footer
                        className={`${card} space-y-2 text-sm text-slate-600`}
                    >
                        <img
                            src="/images/logo.png"
                            alt="Daftarin"
                            className="mx-auto h-8"
                        />
                        <p>Undangan dan buku tamu digital untuk acara Anda.</p>
                        <a href="/" className="font-semibold underline">
                            Buat undangan dengan Daftarin
                        </a>
                    </footer>
                </div>

                <Dialog>
                    <DialogTrigger asChild>
                        <Button
                            className={`fixed bottom-4 left-1/2 h-12 -translate-x-1/2 rounded-full bg-(--accent) px-8 text-white shadow-lg hover:bg-(--accent) hover:opacity-90 ${cover && !scrolled ? 'hidden' : ''}`}
                        >
                            Tampilkan QR
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-sm bg-white text-center text-slate-800">
                        <DialogTitle className="text-center">
                            {guest.name}
                        </DialogTitle>
                        <DialogDescription className="text-center">
                            Tunjukkan kepada petugas penerima tamu.
                        </DialogDescription>
                        {code}
                    </DialogContent>
                </Dialog>
            </main>
        </>
    );
}

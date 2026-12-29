import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { toast, Toaster } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';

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
};

type Guest = { name: string; companions: number; code: string };

const card = 'rounded-3xl border border-rose-100 bg-white p-6 shadow-sm';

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
            <h2 className="font-serif text-2xl text-rose-900">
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
                    className="bg-rose-800 text-white hover:bg-rose-900"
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
                        className="border-rose-200 bg-white text-rose-900"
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
    const couple = `${wedding.bride_name} & ${wedding.groom_name}`;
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

            <main className="min-h-screen bg-gradient-to-b from-rose-50 via-stone-50 to-rose-50 pb-28 text-center text-slate-800">
                <div className="mx-auto max-w-md space-y-5 p-4">
                    <header className="space-y-4 pt-4">
                        {wedding.cover_url && !coverFailed && (
                            <img
                                src={wedding.cover_url}
                                alt={couple}
                                onError={() => setCoverFailed(true)}
                                className="max-h-[70vh] w-full rounded-t-full rounded-b-3xl object-cover shadow-md"
                            />
                        )}
                        <p className="text-sm tracking-[0.3em] text-rose-700 uppercase">
                            Pernikahan
                        </p>
                        <h1 className="font-serif text-4xl text-rose-900">
                            {couple}
                        </h1>
                    </header>

                    <p className="space-y-1">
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
                                wedding.bride_name,
                                wedding.bride_parents,
                                'Putri dari',
                            ],
                            [
                                wedding.groom_name,
                                wedding.groom_parents,
                                'Putra dari',
                            ],
                        ].map(([name, parents, label], i) => (
                            <p key={i}>
                                <span className="block font-serif text-2xl text-rose-900">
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

                    <footer className="space-y-2 pt-6 text-sm text-slate-600">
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
                        <Button className="fixed bottom-4 left-1/2 h-12 -translate-x-1/2 rounded-full bg-rose-800 px-8 text-white shadow-lg hover:bg-rose-900">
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

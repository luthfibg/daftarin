import { Head } from '@inertiajs/react';

export default function Invitation({
    event,
    guest,
    qr,
}: {
    event: { name: string; venue: string; starts_at: string };
    guest: { name: string; companions: number; code: string };
    qr: string;
}) {
    return (
        <>
            <Head title={`Undangan ${event.name}`} />

            <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-teal-50 to-white p-4 text-center text-slate-800">
                <div className="w-full max-w-sm space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                    <img
                        src="/images/logo.png"
                        alt="Daftarin"
                        className="mx-auto h-8"
                    />
                    <h1 className="text-2xl font-bold text-slate-900">
                        {event.name}
                    </h1>
                    <p className="text-sm text-slate-600">
                        {new Date(event.starts_at).toLocaleString('id-ID', {
                            dateStyle: 'full',
                            timeStyle: 'short',
                        })}
                        <br />
                        {event.venue}
                    </p>
                    <p className="text-lg font-semibold">
                        {guest.name}
                        {guest.companions > 0 &&
                            ` +${guest.companions} pendamping`}
                    </p>
                    <img src={qr} alt="Kode QR undangan" className="mx-auto" />
                    <p className="font-mono text-xl tracking-widest">
                        {guest.code}
                    </p>
                    <p className="text-sm text-slate-500">
                        Tunjukkan QR atau kode ini saat datang. Simpan tangkapan
                        layar untuk berjaga-jaga.
                    </p>
                </div>
            </main>
        </>
    );
}

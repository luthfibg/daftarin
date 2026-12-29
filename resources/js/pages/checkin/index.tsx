import { Form, Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import CheckInController from '@/actions/App/Http/Controllers/CheckInController';
import { CloseCheckInButton } from '@/components/close-check-in-button';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { QrScanner } from '@/components/qr-scanner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { index as events } from '@/routes/events';
import {
    destroy,
    download,
    index,
    scan,
    store,
    update,
} from '@/routes/events/checkin';

type Match = {
    id: number;
    name: string;
    code: string;
    category: string | null;
    invited: number;
    attended: number | null;
    checked_in_at: string | null;
};

/** Jam perangkat di lokasi, format input datetime-local. */
function localNow() {
    const now = new Date();

    return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
}

function MatchCard({
    eventId,
    guest,
    lateTime,
    canUndo,
    closed,
}: {
    closed: boolean;
    eventId: number;
    guest: Match;
    lateTime: string;
    canUndo: boolean;
}) {
    const [attended, setAttended] = useState(guest.attended ?? guest.invited);
    const [processing, setProcessing] = useState(false);
    const target = { event: eventId, guest: guest.id };

    return (
        <li className="space-y-3 rounded-lg border p-4">
            <div>
                <p className="text-lg font-semibold">{guest.name}</p>
                <p className="text-sm text-muted-foreground">
                    {[guest.code, guest.category, `${guest.invited} orang`]
                        .filter(Boolean)
                        .join(' · ')}
                </p>
            </div>

            {closed ? (
                <p className="font-medium">
                    {guest.checked_in_at
                        ? `Hadir ${guest.checked_in_at} (${guest.attended} orang)`
                        : 'Tidak hadir'}
                </p>
            ) : guest.checked_in_at ? (
                <div className="flex flex-wrap items-center gap-3">
                    <p className="w-full font-medium">
                        Sudah check-in {guest.checked_in_at} ({guest.attended}{' '}
                        orang)
                    </p>
                    <Input
                        type="number"
                        min={1}
                        max={21}
                        value={attended}
                        onChange={(e) => setAttended(Number(e.target.value))}
                        aria-label="Jumlah orang hadir"
                        className="w-20"
                    />
                    <Button
                        variant="secondary"
                        size="sm"
                        disabled={attended === guest.attended}
                        onClick={() =>
                            router.patch(update.url(target), { attended })
                        }
                    >
                        Ubah jumlah
                    </Button>
                    {canUndo && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                if (window.confirm('Batalkan check-in ini?')) {
                                    router.delete(destroy.url(target));
                                }
                            }}
                        >
                            Batalkan
                        </Button>
                    )}
                </div>
            ) : (
                <div className="flex items-center gap-3">
                    <Input
                        type="number"
                        min={1}
                        max={21}
                        value={attended}
                        onChange={(e) => setAttended(Number(e.target.value))}
                        aria-label="Jumlah orang hadir"
                        className="w-20"
                    />
                    <Button
                        size="lg"
                        disabled={processing}
                        onClick={() =>
                            router.post(
                                store.url(target),
                                {
                                    attended,
                                    arrived_at: lateTime || localNow(),
                                },
                                {
                                    onStart: () => setProcessing(true),
                                    onFinish: () => setProcessing(false),
                                },
                            )
                        }
                    >
                        Check-in
                    </Button>
                </div>
            )}
        </li>
    );
}

export default function CheckIn({
    event,
    search,
    matches,
    stats,
    canUndo,
    closedAt,
}: {
    closedAt: string | null;
    event: { id: number; name: string };
    search: string;
    matches: Match[];
    stats: { invitations: number; arrived: number; people: number };
    canUndo: boolean;
}) {
    const page = usePage();
    const { errors } = page.props;
    const result = page.flash.scan as
        | { status: 'success' | 'duplicate' | 'not_found'; name: string | null }
        | undefined;
    const [scanning, setScanning] = useState(false);
    const [query, setQuery] = useState(search);
    const [lateTime, setLateTime] = useState('');
    const closed = closedAt !== null;

    const find = (q: string) =>
        router.get(index.url(event.id), { q }, { preserveState: true });

    return (
        <>
            <Head title={`Check-in ${event.name}`} />

            <div className="max-w-xl space-y-6 p-4">
                <Heading
                    title={`Check-in: ${event.name}`}
                    description={`${stats.arrived} undangan datang (${stats.people} orang) dari ${stats.invitations} undangan`}
                />

                {closed ? (
                    <p className="rounded-lg border p-4 font-medium">
                        Check-in ditutup sejak {closedAt}.
                    </p>
                ) : (
                    <>
                        <Button
                            size="lg"
                            className="w-full"
                            onClick={() => setScanning(!scanning)}
                        >
                            {scanning ? 'Tutup kamera' : 'Scan QR'}
                        </Button>
                        {scanning && (
                            <QrScanner
                                onScan={(text) => {
                                    // QR berisi tautan undangan; kodenya di bagian akhir.
                                    const code = text.split('/').pop() ?? text;
                                    setScanning(false);
                                    setQuery(code);
                                    router.post(
                                        scan.url(event.id),
                                        {
                                            code,
                                            arrived_at: lateTime || localNow(),
                                        },
                                        { preserveState: true },
                                    );
                                }}
                            />
                        )}
                    </>
                )}

                {result && (
                    <p
                        role="status"
                        className={`rounded-lg p-4 text-center text-xl font-bold text-white ${
                            result.status === 'success'
                                ? 'bg-green-600'
                                : result.status === 'duplicate'
                                  ? 'bg-amber-600'
                                  : 'bg-red-600'
                        }`}
                    >
                        {result.status === 'success' && `HADIR: ${result.name}`}
                        {result.status === 'duplicate' &&
                            `SUDAH CHECK-IN: ${result.name}`}
                        {result.status === 'not_found' &&
                            'QR tidak terdaftar di acara ini'}
                    </p>
                )}

                <form
                    className="flex gap-2"
                    onSubmit={(e) => {
                        e.preventDefault();
                        find(query);
                    }}
                >
                    <Input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Kode, nama, atau telepon"
                        aria-label="Cari tamu"
                    />
                    <Button variant="secondary">Cari</Button>
                </form>

                <InputError message={errors.attended ?? errors.arrived_at} />

                {search !== '' && matches.length === 0 && (
                    <p className="text-sm text-destructive">
                        Tidak ditemukan di acara ini.
                    </p>
                )}
                <ul className="space-y-3">
                    {matches.map((guest) => (
                        <MatchCard
                            key={`${guest.id}-${guest.checked_in_at}-${guest.attended}`}
                            eventId={event.id}
                            guest={guest}
                            lateTime={lateTime}
                            canUndo={canUndo}
                            closed={closed}
                        />
                    ))}
                </ul>

                {!closed && (
                    <details className="rounded-lg border p-4">
                        <summary className="font-medium">
                            Tamu tanpa undangan
                        </summary>
                        <Form
                            {...CheckInController.walkIn.form(event.id)}
                            transform={(data) => ({
                                ...data,
                                arrived_at: lateTime || localNow(),
                            })}
                            resetOnSuccess
                            className="mt-4 space-y-3"
                        >
                            {({ processing, errors }) => (
                                <>
                                    <Input
                                        name="name"
                                        placeholder="Nama"
                                        aria-label="Nama"
                                        required
                                    />
                                    <InputError message={errors.name} />
                                    <Input
                                        name="phone"
                                        type="tel"
                                        placeholder="Telepon (opsional)"
                                        aria-label="Telepon"
                                    />
                                    <Input
                                        name="attended"
                                        type="number"
                                        min={1}
                                        max={21}
                                        defaultValue={1}
                                        aria-label="Jumlah orang"
                                    />
                                    <Button disabled={processing}>
                                        Catat hadir
                                    </Button>
                                </>
                            )}
                        </Form>
                    </details>
                )}

                <details className="rounded-lg border p-4">
                    <summary className="font-medium">
                        Cadangan bila internet mati
                    </summary>
                    <div className="mt-4 space-y-3 text-sm">
                        <p>
                            Unduh daftar tamu sebelum acara. Bila offline, catat
                            jam datang di daftar itu, lalu masukkan belakangan
                            dengan mengisi jam di bawah.
                        </p>
                        <Button asChild variant="outline">
                            <a href={download.url(event.id)}>
                                Unduh daftar tamu (CSV)
                            </a>
                        </Button>
                        <div className="grid gap-2">
                            <Label htmlFor="late">
                                Jam datang untuk input susulan
                            </Label>
                            <Input
                                id="late"
                                type="datetime-local"
                                value={lateTime}
                                onChange={(e) => setLateTime(e.target.value)}
                            />
                        </div>
                    </div>
                </details>
                {lateTime && (
                    <p className="font-medium text-amber-600">
                        Mode input susulan aktif. Kosongkan jam untuk kembali
                        normal.
                    </p>
                )}

                {canUndo && !closed && (
                    <CloseCheckInButton eventId={event.id} />
                )}
            </div>
        </>
    );
}

CheckIn.layout = {
    breadcrumbs: [{ title: 'Acara', href: events() }],
};

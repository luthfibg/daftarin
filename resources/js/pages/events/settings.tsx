import { Head, router, useForm } from '@inertiajs/react';
import { CloseCheckInButton } from '@/components/close-check-in-button';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { index as events, reopen } from '@/routes/events';
import { update } from '@/routes/events/settings';

export default function EventSettings({
    event,
}: {
    event: {
        id: number;
        name: string;
        ends_at: string | null;
        timezone: string;
        auto_close: boolean;
        closed_at: string | null;
    };
}) {
    const form = useForm({
        auto_close: event.auto_close,
        timezone: event.timezone,
    });
    const closed = event.closed_at !== null;

    return (
        <>
            <Head title={`Pengaturan ${event.name}`} />

            <div className="max-w-xl space-y-6 p-4">
                <Heading title={`Pengaturan: ${event.name}`} />

                {closed ? (
                    <div className="space-y-3 rounded-lg border p-4">
                        <p className="font-medium">
                            Check-in ditutup sejak {event.closed_at}.
                        </p>
                        <Button
                            variant="outline"
                            onClick={() => router.post(reopen.url(event.id))}
                        >
                            Buka check-in lagi
                        </Button>
                    </div>
                ) : (
                    <>
                        <form
                            className="space-y-4 rounded-lg border p-4"
                            onSubmit={(e) => {
                                e.preventDefault();
                                form.put(update.url(event.id));
                            }}
                        >
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <p className="font-medium">
                                        Akhiri check-in otomatis
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {event.ends_at
                                            ? `Ditutup pada waktu selesai acara: ${new Date(event.ends_at).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })}. Bila waktunya sudah lewat, langsung tertutup saat disimpan.`
                                            : 'Isi waktu selesai acara (menu Ubah) untuk memakai fitur ini.'}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={form.data.auto_close}
                                    aria-label="Akhiri check-in otomatis"
                                    disabled={
                                        !event.ends_at && !form.data.auto_close
                                    }
                                    onClick={() =>
                                        form.setData(
                                            'auto_close',
                                            !form.data.auto_close,
                                        )
                                    }
                                    className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition disabled:opacity-50 ${form.data.auto_close ? 'justify-end bg-teal-600' : 'justify-start bg-neutral-400'}`}
                                >
                                    <span className="size-5 rounded-full bg-white" />
                                </button>
                            </div>
                            <InputError message={form.errors.auto_close} />

                            <div className="grid gap-2">
                                <Label htmlFor="timezone">
                                    Zona waktu lokasi
                                </Label>
                                <select
                                    id="timezone"
                                    value={form.data.timezone}
                                    onChange={(e) =>
                                        form.setData('timezone', e.target.value)
                                    }
                                    className="h-9 rounded-md border bg-background px-3 text-sm"
                                >
                                    <option value="Asia/Jakarta">WIB</option>
                                    <option value="Asia/Makassar">WITA</option>
                                    <option value="Asia/Jayapura">WIT</option>
                                </select>
                                <InputError message={form.errors.timezone} />
                            </div>

                            <Button disabled={form.processing}>Simpan</Button>
                        </form>

                        <CloseCheckInButton eventId={event.id} />
                    </>
                )}
            </div>
        </>
    );
}

EventSettings.layout = {
    breadcrumbs: [{ title: 'Acara', href: events() }],
};

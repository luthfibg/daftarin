import { Head, usePoll } from '@inertiajs/react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { index as events } from '@/routes/events';
import { download } from '@/routes/events/checkin';

type Stats = {
    invitations: number;
    arrived: number;
    absent: number;
    peopleInvited: number;
    peoplePresent: number;
    walkIns: number;
};

export default function Report({
    event,
    stats,
    categories,
    recent,
    absent,
    closedAt,
}: {
    closedAt: string | null;
    event: { id: number; name: string };
    stats: Stats;
    categories: { name: string; total: number; arrived: number }[];
    recent: {
        id: number;
        name: string;
        time: string | null;
        attended: number | null;
    }[];
    absent: { id: number; name: string; category: string | null }[];
}) {
    // Diperbarui otomatis untuk dipantau saat acara berlangsung.
    usePoll(15000);

    const cards = [
        ['Undangan datang', `${stats.arrived} / ${stats.invitations}`],
        [closedAt ? 'Tidak hadir' : 'Belum datang', stats.absent],
        ['Orang hadir', stats.peoplePresent],
        ['Orang diundang', stats.peopleInvited],
        ['Tanpa undangan', stats.walkIns],
    ];

    return (
        <>
            <Head title={`Laporan ${event.name}`} />

            <div className="max-w-3xl space-y-6 p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title={`${closedAt ? 'Rekap final' : 'Laporan'}: ${event.name}`}
                        description={
                            closedAt
                                ? `Check-in ditutup ${closedAt}`
                                : 'Sementara, check-in masih berjalan'
                        }
                    />
                    <Button asChild variant="outline">
                        <a href={download.url(event.id)}>Ekspor CSV</a>
                    </Button>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {cards.map(([label, value]) => (
                        <div key={label} className="rounded-lg border p-4">
                            <p className="text-2xl font-bold">{value}</p>
                            <p className="text-sm text-muted-foreground">
                                {label}
                            </p>
                        </div>
                    ))}
                </div>

                <section className="space-y-2">
                    <Heading variant="small" title="Per kategori" />
                    {categories.map((category) => (
                        <div key={category.name} className="text-sm">
                            <div className="flex justify-between">
                                <span>{category.name}</span>
                                <span>
                                    {category.arrived} / {category.total}
                                </span>
                            </div>
                            <progress
                                className="h-2 w-full accent-teal-500"
                                value={category.arrived}
                                max={category.total}
                            />
                        </div>
                    ))}
                </section>

                <section className="space-y-2">
                    <Heading variant="small" title="Kedatangan terbaru" />
                    <ul className="divide-y text-sm">
                        {recent.map((guest) => (
                            <li
                                key={guest.id}
                                className="flex justify-between py-2"
                            >
                                <span>
                                    {guest.name} ({guest.attended} orang)
                                </span>
                                <span>{guest.time}</span>
                            </li>
                        ))}
                    </ul>
                </section>

                <details>
                    <summary className="font-medium">
                        {closedAt ? 'Tidak hadir' : 'Belum datang'} (
                        {stats.absent})
                    </summary>
                    <ul className="mt-2 divide-y text-sm">
                        {absent.map((guest) => (
                            <li key={guest.id} className="py-2">
                                {guest.name}
                                {guest.category && ` · ${guest.category}`}
                            </li>
                        ))}
                    </ul>
                    {stats.absent > absent.length && (
                        <p className="text-sm text-muted-foreground">
                            Daftar lengkap ada di file ekspor.
                        </p>
                    )}
                </details>
            </div>
        </>
    );
}

Report.layout = {
    breadcrumbs: [{ title: 'Acara', href: events() }],
};

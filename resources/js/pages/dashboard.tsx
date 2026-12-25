import { Head, Link } from '@inertiajs/react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { dashboard } from '@/routes';
import { report } from '@/routes/events';
import { index as checkin } from '@/routes/events/checkin';
import { index as inquiries } from '@/routes/inquiries';
import { index as organizations } from '@/routes/organizations';

type UpcomingEvent = {
    id: number;
    name: string;
    venue: string;
    starts_at: string;
    invitations: number;
    arrived: number;
};

export default function Dashboard({
    platform,
    events,
}: {
    platform: { organizations: number; inquiries: number } | null;
    events: UpcomingEvent[];
}) {
    return (
        <>
            <Head title="Dasbor" />

            <div className="max-w-3xl space-y-4 p-4">
                {platform ? (
                    <>
                        <Heading title="Ringkasan platform" />
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Link
                                href={organizations()}
                                className="rounded-lg border p-4"
                            >
                                <p className="text-3xl font-bold">
                                    {platform.organizations}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Organisasi
                                </p>
                            </Link>
                            <Link
                                href={inquiries()}
                                className="rounded-lg border p-4"
                            >
                                <p className="text-3xl font-bold">
                                    {platform.inquiries}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Pesan belum ditangani
                                </p>
                            </Link>
                        </div>
                    </>
                ) : (
                    <>
                        <Heading title="Acara mendatang" />
                        {events.length === 0 && (
                            <p className="text-sm text-muted-foreground">
                                Belum ada acara mendatang.
                            </p>
                        )}
                        {events.map((event) => (
                            <article
                                key={event.id}
                                className="space-y-2 rounded-lg border p-4"
                            >
                                <p className="font-semibold">{event.name}</p>
                                <p className="text-sm text-muted-foreground">
                                    {new Date(event.starts_at).toLocaleString(
                                        'id-ID',
                                        {
                                            dateStyle: 'long',
                                            timeStyle: 'short',
                                        },
                                    )}
                                    {' · '}
                                    {event.venue}
                                </p>
                                <p className="text-sm">
                                    {event.invitations} undangan ·{' '}
                                    {event.arrived} sudah datang
                                </p>
                                <div className="flex gap-2">
                                    <Button asChild size="sm">
                                        <Link href={checkin(event.id)}>
                                            Check-in
                                        </Link>
                                    </Button>
                                    <Button asChild size="sm" variant="outline">
                                        <Link href={report(event.id)}>
                                            Laporan
                                        </Link>
                                    </Button>
                                </div>
                            </article>
                        ))}
                    </>
                )}
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Dasbor', href: dashboard() }],
};

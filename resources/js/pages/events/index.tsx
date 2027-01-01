import { Head, Link } from '@inertiajs/react';
import type { EventData } from '@/components/event-fields';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { create, display, edit, index, report } from '@/routes/events';
import { index as checkin } from '@/routes/events/checkin';
import { index as guests } from '@/routes/events/guests';
import { edit as settings } from '@/routes/events/settings';
import { edit as wedding } from '@/routes/events/wedding';

export default function Events({
    events,
    canManage,
}: {
    events: (EventData & { closed: boolean })[];
    canManage: boolean;
}) {
    const groups = [
        { title: 'Aktif', items: events.filter((event) => !event.closed) },
        { title: 'Riwayat', items: events.filter((event) => event.closed) },
    ].filter((group) => group.items.length > 0);

    return (
        <>
            <Head title="Acara" />

            <div className="space-y-4 p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading title="Acara" />
                    {canManage && (
                        <Button asChild>
                            <Link href={create()}>Tambah acara</Link>
                        </Button>
                    )}
                </div>

                {events.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        Belum ada acara.
                    </p>
                ) : (
                    groups.map((group) => (
                        <section key={group.title} className="space-y-2">
                            <Heading variant="small" title={group.title} />
                            <ul className="divide-y rounded-lg border">
                                {group.items.map((event) => (
                                    <li
                                        key={event.id}
                                        className="flex flex-wrap items-center justify-between gap-4 p-4"
                                    >
                                        <span>
                                            <span className="block font-medium">
                                                {event.name}
                                            </span>
                                            <span className="text-sm text-muted-foreground">
                                                {new Date(
                                                    event.starts_at,
                                                ).toLocaleString('id-ID', {
                                                    dateStyle: 'long',
                                                    timeStyle: 'short',
                                                })}
                                                {' · '}
                                                {event.venue}
                                            </span>
                                        </span>
                                        <span className="flex flex-wrap gap-2">
                                            <Button asChild>
                                                <Link href={checkin(event.id)}>
                                                    Check-in
                                                </Link>
                                            </Button>
                                            <Button asChild variant="outline">
                                                <a
                                                    href={display.url(event.id)}
                                                    target="_blank"
                                                >
                                                    Layar TV
                                                </a>
                                            </Button>
                                            <Button asChild variant="outline">
                                                <Link href={guests(event.id)}>
                                                    Tamu
                                                </Link>
                                            </Button>
                                            <Button asChild variant="outline">
                                                <Link href={report(event.id)}>
                                                    Laporan
                                                </Link>
                                            </Button>
                                            {canManage && (
                                                <Button
                                                    asChild
                                                    variant="outline"
                                                >
                                                    <Link
                                                        href={wedding(event.id)}
                                                    >
                                                        Undangan
                                                    </Link>
                                                </Button>
                                            )}
                                            {canManage && (
                                                <Button
                                                    asChild
                                                    variant="outline"
                                                >
                                                    <Link
                                                        href={settings(
                                                            event.id,
                                                        )}
                                                    >
                                                        Pengaturan
                                                    </Link>
                                                </Button>
                                            )}
                                            {canManage && (
                                                <Button
                                                    asChild
                                                    variant="outline"
                                                >
                                                    <Link href={edit(event.id)}>
                                                        Ubah
                                                    </Link>
                                                </Button>
                                            )}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))
                )}
            </div>
        </>
    );
}

Events.layout = {
    breadcrumbs: [{ title: 'Acara', href: index() }],
};

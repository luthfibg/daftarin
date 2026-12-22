import { Form, Head, Link } from '@inertiajs/react';
import GuestController from '@/actions/App/Http/Controllers/GuestController';
import type { GuestData } from '@/components/guest-fields';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { index as events } from '@/routes/events';
import { create, edit, upload } from '@/routes/events/guests';

export default function Guests({
    event,
    guests,
    total,
    previousUrl,
    nextUrl,
    search,
    canManage,
}: {
    event: { id: number; name: string };
    guests: GuestData[];
    total: number;
    previousUrl: string | null;
    nextUrl: string | null;
    search: string;
    canManage: boolean;
}) {
    return (
        <>
            <Head title={`Tamu ${event.name}`} />

            <div className="space-y-4 p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title={`Tamu: ${event.name}`}
                        description={`${total} tamu`}
                    />
                    {canManage && (
                        <div className="flex gap-2">
                            <Button asChild variant="outline">
                                <Link href={upload(event.id)}>Impor CSV</Link>
                            </Button>
                            <Button asChild>
                                <Link href={create(event.id)}>Tambah tamu</Link>
                            </Button>
                        </div>
                    )}
                </div>

                <Form
                    {...GuestController.index.form(event.id)}
                    className="flex max-w-md gap-2"
                >
                    <Input
                        name="search"
                        defaultValue={search}
                        placeholder="Cari nama, telepon, atau email"
                        aria-label="Cari tamu"
                    />
                    <Button variant="secondary">Cari</Button>
                </Form>

                {guests.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        Tidak ada tamu.
                    </p>
                ) : (
                    <ul className="divide-y rounded-lg border">
                        {guests.map((guest) => (
                            <li
                                key={guest.id}
                                className="flex items-center justify-between gap-4 p-4"
                            >
                                <span>
                                    <span className="block font-medium">
                                        {guest.name}
                                    </span>
                                    <span className="text-sm text-muted-foreground">
                                        {[
                                            guest.category,
                                            guest.phone,
                                            guest.email,
                                            guest.companions > 0
                                                ? `+${guest.companions} pendamping`
                                                : null,
                                        ]
                                            .filter(Boolean)
                                            .join(' · ')}
                                    </span>
                                </span>
                                {canManage && (
                                    <Button asChild variant="outline">
                                        <Link
                                            href={edit({
                                                event: event.id,
                                                guest: guest.id,
                                            })}
                                        >
                                            Ubah
                                        </Link>
                                    </Button>
                                )}
                            </li>
                        ))}
                    </ul>
                )}

                <div className="flex gap-2">
                    {previousUrl && (
                        <Button asChild variant="outline">
                            <Link href={previousUrl}>Sebelumnya</Link>
                        </Button>
                    )}
                    {nextUrl && (
                        <Button asChild variant="outline">
                            <Link href={nextUrl}>Berikutnya</Link>
                        </Button>
                    )}
                </div>
            </div>
        </>
    );
}

Guests.layout = {
    breadcrumbs: [{ title: 'Acara', href: events() }],
};

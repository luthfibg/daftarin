import { Form, Head } from '@inertiajs/react';
import GuestController from '@/actions/App/Http/Controllers/GuestController';
import { GuestFields } from '@/components/guest-fields';
import type { GuestData } from '@/components/guest-fields';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { index as events } from '@/routes/events';

export default function EditGuest({
    event,
    guest,
}: {
    event: { id: number; name: string };
    guest: GuestData;
}) {
    return (
        <>
            <Head title="Ubah tamu" />

            <div className="max-w-xl space-y-4 p-4">
                <Heading title="Ubah tamu" description={event.name} />

                <Form
                    {...GuestController.update.form({
                        event: event.id,
                        guest: guest.id,
                    })}
                    className="space-y-4"
                >
                    {({ processing, errors }) => (
                        <>
                            <GuestFields guest={guest} errors={errors} />
                            <Button disabled={processing}>Simpan</Button>
                        </>
                    )}
                </Form>

                <Form
                    {...GuestController.destroy.form({
                        event: event.id,
                        guest: guest.id,
                    })}
                    onBefore={() => window.confirm('Hapus tamu ini?')}
                >
                    {({ processing }) => (
                        <Button variant="destructive" disabled={processing}>
                            Hapus tamu
                        </Button>
                    )}
                </Form>
            </div>
        </>
    );
}

EditGuest.layout = {
    breadcrumbs: [{ title: 'Acara', href: events() }],
};

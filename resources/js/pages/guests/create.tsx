import { Form, Head } from '@inertiajs/react';
import GuestController from '@/actions/App/Http/Controllers/GuestController';
import { GuestFields } from '@/components/guest-fields';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { index as events } from '@/routes/events';

export default function CreateGuest({
    event,
}: {
    event: { id: number; name: string };
}) {
    return (
        <>
            <Head title="Tambah tamu" />

            <div className="max-w-xl space-y-4 p-4">
                <Heading title="Tambah tamu" description={event.name} />

                <Form
                    {...GuestController.store.form(event.id)}
                    className="space-y-4"
                >
                    {({ processing, errors }) => (
                        <>
                            <GuestFields errors={errors} />
                            <Button disabled={processing}>Simpan</Button>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

CreateGuest.layout = {
    breadcrumbs: [{ title: 'Acara', href: events() }],
};

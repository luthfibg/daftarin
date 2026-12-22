import { Form, Head } from '@inertiajs/react';
import EventController from '@/actions/App/Http/Controllers/EventController';
import { EventFields } from '@/components/event-fields';
import type { EventData } from '@/components/event-fields';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { index } from '@/routes/events';

export default function EditEvent({ event }: { event: EventData }) {
    return (
        <>
            <Head title={event.name} />

            <div className="max-w-xl space-y-4 p-4">
                <Heading title="Ubah acara" />

                <Form
                    {...EventController.update.form(event.id)}
                    className="space-y-4"
                >
                    {({ processing, errors }) => (
                        <>
                            <EventFields event={event} errors={errors} />
                            <Button disabled={processing}>Simpan</Button>
                        </>
                    )}
                </Form>

                <Form
                    {...EventController.destroy.form(event.id)}
                    onBefore={() => window.confirm('Hapus acara ini?')}
                >
                    {({ processing }) => (
                        <Button variant="destructive" disabled={processing}>
                            Hapus acara
                        </Button>
                    )}
                </Form>
            </div>
        </>
    );
}

EditEvent.layout = {
    breadcrumbs: [{ title: 'Acara', href: index() }],
};

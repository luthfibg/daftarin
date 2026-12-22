import { Form, Head } from '@inertiajs/react';
import EventController from '@/actions/App/Http/Controllers/EventController';
import { EventFields } from '@/components/event-fields';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { index } from '@/routes/events';

export default function CreateEvent() {
    return (
        <>
            <Head title="Tambah acara" />

            <div className="max-w-xl space-y-4 p-4">
                <Heading title="Tambah acara" />

                <Form {...EventController.store.form()} className="space-y-4">
                    {({ processing, errors }) => (
                        <>
                            <EventFields errors={errors} />
                            <Button disabled={processing}>Simpan</Button>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

CreateEvent.layout = {
    breadcrumbs: [{ title: 'Acara', href: index() }],
};

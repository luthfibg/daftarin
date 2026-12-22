import { Form, Head } from '@inertiajs/react';
import OrganizationController from '@/actions/App/Http/Controllers/OrganizationController';
import Heading from '@/components/heading';
import { OrganizationFields } from '@/components/organization-fields';
import { Button } from '@/components/ui/button';
import { index } from '@/routes/organizations';

export default function CreateOrganization() {
    return (
        <>
            <Head title="Tambah organisasi" />

            <div className="max-w-xl space-y-4 p-4">
                <Heading title="Tambah organisasi" />

                <Form
                    {...OrganizationController.store.form()}
                    className="space-y-4"
                >
                    {({ processing, errors }) => (
                        <>
                            <OrganizationFields errors={errors} />
                            <Button disabled={processing}>Simpan</Button>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

CreateOrganization.layout = {
    breadcrumbs: [{ title: 'Organisasi', href: index() }],
};

import { Form, Head } from '@inertiajs/react';
import OrganizationController from '@/actions/App/Http/Controllers/OrganizationController';
import OrganizationUserController from '@/actions/App/Http/Controllers/OrganizationUserController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { OrganizationFields } from '@/components/organization-fields';
import type { OrganizationData } from '@/components/organization-fields';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { index } from '@/routes/organizations';

type Account = {
    id: number;
    name: string;
    email: string;
    role: 'client_admin' | 'usher';
    is_active: boolean;
};

const selectClass = 'h-9 rounded-md border bg-background px-3 text-sm';

function AccountForm({
    organizationId,
    account,
}: {
    organizationId: number;
    account?: Account;
}) {
    const key = account?.id ?? 'new';
    const form = account
        ? OrganizationUserController.update.form({
              organization: organizationId,
              user: account.id,
          })
        : OrganizationUserController.store.form(organizationId);

    return (
        <Form
            {...form}
            options={{ preserveScroll: true }}
            resetOnSuccess={account ? ['password'] : true}
            errorBag={`account-${key}`}
            className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2"
        >
            {({ processing, errors }) => (
                <>
                    <div className="grid gap-2">
                        <Label htmlFor={`name-${key}`}>Nama</Label>
                        <Input
                            id={`name-${key}`}
                            name="name"
                            defaultValue={account?.name}
                            required
                        />
                        <InputError message={errors.name} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor={`email-${key}`}>Email</Label>
                        <Input
                            id={`email-${key}`}
                            name="email"
                            type="email"
                            defaultValue={account?.email}
                            required
                        />
                        <InputError message={errors.email} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor={`role-${key}`}>Peran</Label>
                        <select
                            id={`role-${key}`}
                            name="role"
                            defaultValue={account?.role ?? 'client_admin'}
                            className={selectClass}
                        >
                            <option value="client_admin">Admin Klien</option>
                            <option value="usher">Petugas</option>
                        </select>
                        <InputError message={errors.role} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor={`password-${key}`}>
                            {account
                                ? 'Kata sandi baru (opsional)'
                                : 'Kata sandi'}
                        </Label>
                        <PasswordInput
                            id={`password-${key}`}
                            name="password"
                            required={!account}
                            autoComplete="new-password"
                        />
                        <InputError message={errors.password} />
                    </div>
                    {account && (
                        <div className="grid gap-2">
                            <Label htmlFor={`active-${key}`}>Status akun</Label>
                            <select
                                id={`active-${key}`}
                                name="is_active"
                                defaultValue={account.is_active ? '1' : '0'}
                                className={selectClass}
                            >
                                <option value="1">Aktif</option>
                                <option value="0">Nonaktif</option>
                            </select>
                        </div>
                    )}
                    <div className="sm:col-span-2">
                        <Button disabled={processing}>
                            {account ? 'Simpan akun' : 'Tambah akun'}
                        </Button>
                    </div>
                </>
            )}
        </Form>
    );
}

export default function EditOrganization({
    organization,
    users,
}: {
    organization: OrganizationData;
    users: Account[];
}) {
    return (
        <>
            <Head title={organization.name} />

            <div className="max-w-3xl space-y-8 p-4">
                <section className="space-y-4">
                    <Heading title={organization.name} />
                    <Form
                        {...OrganizationController.update.form(organization.id)}
                        options={{ preserveScroll: true }}
                        className="space-y-4"
                    >
                        {({ processing, errors }) => (
                            <>
                                <OrganizationFields
                                    organization={organization}
                                    errors={errors}
                                />
                                <div className="grid gap-2">
                                    <Label htmlFor="status">Status</Label>
                                    <select
                                        id="status"
                                        name="status"
                                        defaultValue={organization.status}
                                        className={selectClass}
                                    >
                                        <option value="active">Aktif</option>
                                        <option value="suspended">
                                            Ditangguhkan
                                        </option>
                                    </select>
                                    <InputError message={errors.status} />
                                </div>
                                <Button disabled={processing}>Simpan</Button>
                            </>
                        )}
                    </Form>
                </section>

                <section className="space-y-4">
                    <Heading variant="small" title="Akun klien" />
                    {users.map((account) => (
                        <AccountForm
                            key={account.id}
                            organizationId={organization.id}
                            account={account}
                        />
                    ))}
                    <Heading variant="small" title="Tambah akun baru" />
                    <AccountForm organizationId={organization.id} />
                </section>
            </div>
        </>
    );
}

EditOrganization.layout = {
    breadcrumbs: [{ title: 'Organisasi', href: index() }],
};

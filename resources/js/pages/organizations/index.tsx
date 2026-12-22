import { Head, Link } from '@inertiajs/react';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { create, edit, index } from '@/routes/organizations';

type Row = {
    id: number;
    name: string;
    status: 'active' | 'suspended';
    status_label: string;
    users_count: number;
};

export default function Organizations({
    organizations,
}: {
    organizations: Row[];
}) {
    return (
        <>
            <Head title="Organisasi" />

            <div className="space-y-4 p-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Organisasi"
                        description="Klien WO/EO yang memakai platform"
                    />
                    <Button asChild>
                        <Link href={create()}>Tambah organisasi</Link>
                    </Button>
                </div>

                {organizations.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        Belum ada organisasi.
                    </p>
                ) : (
                    <ul className="divide-y rounded-lg border">
                        {organizations.map((organization) => (
                            <li key={organization.id}>
                                <Link
                                    href={edit(organization.id)}
                                    className="flex items-center justify-between gap-4 p-4 hover:bg-muted/50"
                                >
                                    <span>
                                        <span className="block font-medium">
                                            {organization.name}
                                        </span>
                                        <span className="text-sm text-muted-foreground">
                                            {organization.users_count} akun
                                        </span>
                                    </span>
                                    <Badge
                                        variant={
                                            organization.status === 'active'
                                                ? 'secondary'
                                                : 'destructive'
                                        }
                                    >
                                        {organization.status_label}
                                    </Badge>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
}

Organizations.layout = {
    breadcrumbs: [{ title: 'Organisasi', href: index() }],
};

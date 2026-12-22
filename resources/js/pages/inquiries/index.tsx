import { Head, Link } from '@inertiajs/react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { index, update } from '@/routes/inquiries';

type Inquiry = {
    id: number;
    type: 'registration' | 'question';
    name: string;
    email: string;
    phone: string | null;
    company: string | null;
    message: string;
    date: string | null;
    handled: boolean;
};

export default function Inquiries({ inquiries }: { inquiries: Inquiry[] }) {
    return (
        <>
            <Head title="Pesan Masuk" />

            <div className="max-w-3xl space-y-4 p-4">
                <Heading title="Pesan Masuk" />

                {inquiries.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                        Belum ada pesan.
                    </p>
                )}

                {inquiries.map((item) => (
                    <article
                        key={item.id}
                        className="space-y-2 rounded-lg border p-4 text-sm"
                    >
                        <p className="font-medium">
                            {item.type === 'registration'
                                ? 'Pendaftaran'
                                : 'Pertanyaan'}
                            : {item.name}
                        </p>
                        <p className="text-muted-foreground">
                            {[item.company, item.email, item.phone, item.date]
                                .filter(Boolean)
                                .join(' · ')}
                        </p>
                        <p className="whitespace-pre-line">{item.message}</p>
                        {item.handled ? (
                            <p className="text-muted-foreground">Selesai</p>
                        ) : (
                            <Button asChild variant="outline" size="sm">
                                <Link
                                    href={update(item.id)}
                                    as="button"
                                    preserveScroll
                                >
                                    Tandai selesai
                                </Link>
                            </Button>
                        )}
                    </article>
                ))}
            </div>
        </>
    );
}

Inquiries.layout = {
    breadcrumbs: [{ title: 'Pesan Masuk', href: index() }],
};

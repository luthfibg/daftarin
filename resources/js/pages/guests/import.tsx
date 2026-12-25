import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { index as events } from '@/routes/events';
import { index, process, template } from '@/routes/events/guests';

type Preview = {
    validCount: number;
    sample: { name: string; phone: string | null; category: string | null }[];
    skippedCount: number;
    skipped: { line: number; name: string; reason: string }[];
};

export default function ImportGuests({
    event,
    preview,
}: {
    event: { id: number; name: string };
    preview: Preview | null;
}) {
    const form = useForm<{ file: File | null }>({ file: null });
    const [previewed, setPreviewed] = useState<File | null>(null);
    const current = previewed !== null && previewed === form.data.file;

    const send = (commit: boolean) => {
        form.transform((data) => ({ ...data, commit }));
        form.post(process.url(event.id), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => setPreviewed(form.data.file),
        });
    };

    return (
        <>
            <Head title="Impor tamu" />

            <div className="max-w-2xl space-y-4 p-4">
                <Heading title="Impor tamu" description={event.name} />

                <p className="text-sm text-muted-foreground">
                    File CSV dengan judul kolom: nama, telepon, email, kategori,
                    pendamping, catatan.{' '}
                    <a
                        href={template.url(event.id)}
                        download
                        className="underline"
                    >
                        Unduh contoh
                    </a>
                </p>

                <Input
                    type="file"
                    accept=".csv,.txt"
                    aria-label="File CSV"
                    onChange={(e) =>
                        form.setData('file', e.target.files?.[0] ?? null)
                    }
                />
                <InputError message={form.errors.file} />

                <div className="flex gap-2">
                    <Button
                        variant="secondary"
                        disabled={!form.data.file || form.processing}
                        onClick={() => send(false)}
                    >
                        Periksa file
                    </Button>
                    <Button asChild variant="ghost">
                        <Link href={index(event.id)}>Kembali</Link>
                    </Button>
                </div>

                {preview && current && (
                    <div className="space-y-4">
                        <p className="font-medium">
                            {preview.validCount} siap diimpor,{' '}
                            {preview.skippedCount} dilewati
                        </p>
                        <ul className="text-sm">
                            {preview.sample.map((row, i) => (
                                <li key={i}>
                                    {[row.name, row.phone, row.category]
                                        .filter(Boolean)
                                        .join(' · ')}
                                </li>
                            ))}
                        </ul>
                        {preview.skipped.length > 0 && (
                            <ul className="text-sm text-destructive">
                                {preview.skipped.map((row) => (
                                    <li key={row.line}>
                                        Baris {row.line} ({row.name || '-'}):{' '}
                                        {row.reason}
                                    </li>
                                ))}
                            </ul>
                        )}
                        <Button
                            disabled={
                                preview.validCount === 0 || form.processing
                            }
                            onClick={() => send(true)}
                        >
                            Impor {preview.validCount} tamu
                        </Button>
                    </div>
                )}
            </div>
        </>
    );
}

ImportGuests.layout = {
    breadcrumbs: [{ title: 'Acara', href: events() }],
};

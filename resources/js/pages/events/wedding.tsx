import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { compressImage } from '@/lib/compress-image';
import { index as events } from '@/routes/events';
import { update } from '@/routes/events/wedding';

const sections = [
    {
        title: 'Mempelai wanita',
        fields: [
            ['bride_name', 'Nama', 'text', true],
            ['bride_parents', 'Nama orang tua (opsional)', 'text', false],
        ],
    },
    {
        title: 'Mempelai pria',
        fields: [
            ['groom_name', 'Nama', 'text', true],
            ['groom_parents', 'Nama orang tua (opsional)', 'text', false],
        ],
    },
    {
        title: 'Akad (boleh dikosongkan)',
        fields: [
            ['akad_at', 'Waktu', 'datetime-local', false],
            ['akad_place', 'Tempat', 'text', false],
            ['akad_address', 'Alamat (opsional)', 'text', false],
            ['akad_coordinates', 'Koordinat (opsional)', 'text', false],
        ],
    },
    {
        title: 'Resepsi',
        fields: [
            ['reception_at', 'Waktu', 'datetime-local', true],
            ['reception_place', 'Tempat', 'text', true],
            ['reception_address', 'Alamat (opsional)', 'text', false],
            ['reception_coordinates', 'Koordinat (opsional)', 'text', false],
        ],
    },
] as const;

type Name = (typeof sections)[number]['fields'][number][0];

export default function WeddingDetails({
    event,
    defaults,
    wedding,
    coverUrl,
}: {
    event: { id: number; name: string };
    defaults: { reception_at: string; reception_place: string };
    wedding: Record<Name, string | null> | null;
    coverUrl: string | null;
}) {
    const initial = Object.fromEntries(
        sections
            .flatMap((section) => section.fields.map(([name]) => name))
            .map((name) => [name, wedding?.[name] ?? '']),
    ) as Record<Name, string>;

    const form = useForm<Record<Name, string> & { cover: File | null }>({
        ...initial,
        ...(wedding ? {} : defaults),
        cover: null,
    });
    const [preview, setPreview] = useState<string | null>(null);
    const [preparing, setPreparing] = useState(false);
    const [photoError, setPhotoError] = useState('');

    const choose = async (file: File | undefined) => {
        setPhotoError('');
        setPreview(null);
        form.setData('cover', null);

        if (!file) {
            return;
        }

        setPreparing(true);

        try {
            const small = await compressImage(file);
            form.setData((data) => ({ ...data, cover: small }));
            setPreview(URL.createObjectURL(small));
        } catch {
            setPhotoError('Foto tidak bisa diproses. Pakai foto JPG atau PNG.');
        } finally {
            setPreparing(false);
        }
    };

    const shown = preview ?? coverUrl;

    return (
        <>
            <Head title={`Undangan ${event.name}`} />

            <form
                className="max-w-xl space-y-6 p-4"
                onSubmit={(e) => {
                    e.preventDefault();
                    form.post(update.url(event.id), {
                        preserveScroll: true,
                        onSuccess: () => {
                            setPreview(null);
                            form.setData('cover', null);
                        },
                    });
                }}
            >
                <Heading
                    title={`Undangan wedding: ${event.name}`}
                    description="Koordinat: di Google Maps, tekan lama pada lokasi lalu salin angkanya."
                />

                {sections.map((section) => (
                    <fieldset
                        key={section.title}
                        className="space-y-3 rounded-lg border p-4"
                    >
                        <legend className="px-1 font-medium">
                            {section.title}
                        </legend>
                        {section.fields.map(([name, label, type, required]) => (
                            <div key={name} className="grid gap-2">
                                <Label htmlFor={name}>{label}</Label>
                                <Input
                                    id={name}
                                    type={type}
                                    required={required}
                                    value={form.data[name]}
                                    onChange={(e) =>
                                        form.setData(name, e.target.value)
                                    }
                                />
                                <InputError message={form.errors[name]} />
                                {name.endsWith('_coordinates') &&
                                    form.data[name] && (
                                        <a
                                            className="text-sm underline"
                                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(form.data[name])}`}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            Cek titik di peta
                                        </a>
                                    )}
                            </div>
                        ))}
                    </fieldset>
                ))}

                <div className="grid gap-2">
                    <Label htmlFor="cover">Foto sampul (prewed)</Label>
                    {shown && (
                        <img
                            src={shown}
                            alt="Foto sampul"
                            className="max-h-80 rounded-lg object-contain"
                        />
                    )}
                    <Input
                        id="cover"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => void choose(e.target.files?.[0])}
                    />
                    <InputError message={photoError || form.errors.cover} />
                </div>

                <Button disabled={form.processing || preparing}>
                    {preparing ? 'Menyiapkan foto…' : 'Simpan'}
                </Button>
            </form>
        </>
    );
}

WeddingDetails.layout = {
    breadcrumbs: [{ title: 'Acara', href: events() }],
};

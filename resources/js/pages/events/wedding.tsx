import { Head, useForm } from '@inertiajs/react';
import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { GalleryManager } from '@/components/gallery-manager';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { animations, WeddingBackdrop } from '@/components/wedding-backdrop';
import { compressImage } from '@/lib/compress-image';
import { themes, themeStyle } from '@/lib/wedding-themes';
import { weddingAudioTracks } from '@/lib/wedding-audio';
import { index as events } from '@/routes/events';
import { update } from '@/routes/events/wedding';

const sections = [
    {
        title: 'Mempelai pria',
        fields: [
            ['groom_name', 'Nama', 'text', true],
            ['groom_parents', 'Nama orang tua (opsional)', 'text', false],
        ],
    },
    {
        title: 'Mempelai wanita',
        fields: [
            ['bride_name', 'Nama', 'text', true],
            ['bride_parents', 'Nama orang tua (opsional)', 'text', false],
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
    appearance,
    photos,
    photoLimit,
}: {
    photos: { id: number; url: string }[];
    photoLimit: number;
    appearance: {
        theme: string;
        cover_position: string;
        animation: string;
    };
    event: { id: number; name: string };
    defaults: { reception_at: string; reception_place: string };
    wedding:
        | (Record<Name, string | null> & {
              audio_track: string | null;
          })
        | null;
    coverUrl: string | null;
}) {
    const initial = Object.fromEntries(
        sections
            .flatMap((section) => section.fields.map(([name]) => name))
            .map((name) => [name, wedding?.[name] ?? '']),
    ) as Record<Name, string>;

    const form = useForm<
        Record<Name, string> & {
            theme: string;
            cover_position: string;
            animation: string;
            audio_track: string;
            cover: File | null;
        }
    >({
        ...initial,
        ...appearance,
        ...(wedding ? {} : defaults),
        audio_track: wedding?.audio_track ?? '',
        cover: null,
    });
    const [preview, setPreview] = useState<string | null>(null);
    const [previewingAudio, setPreviewingAudio] = useState(false);
    const [audioPreviewError, setAudioPreviewError] = useState('');
    const [preparing, setPreparing] = useState(false);
    const [photoError, setPhotoError] = useState('');
    const previewAudio = useRef<HTMLAudioElement>(null);

    const selectedAudio = weddingAudioTracks.find(
        (track) => track.id === form.data.audio_track,
    );

    useEffect(() => {
        previewAudio.current?.pause();
        setPreviewingAudio(false);
        setAudioPreviewError('');
    }, [form.data.audio_track]);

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
                    <Input
                        id="cover"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => void choose(e.target.files?.[0])}
                    />
                    <InputError message={photoError || form.errors.cover} />

                    <Label htmlFor="cover_position">
                        Fokus foto (untuk foto landscape)
                    </Label>
                    <select
                        id="cover_position"
                        value={form.data.cover_position}
                        onChange={(e) =>
                            form.setData('cover_position', e.target.value)
                        }
                        className="h-9 rounded-md border bg-background px-3 text-sm"
                    >
                        <option value="left">Kiri</option>
                        <option value="center">Tengah</option>
                        <option value="right">Kanan</option>
                    </select>
                </div>

                <fieldset className="space-y-3 rounded-lg border p-4">
                    <legend className="px-1 font-medium">Tema warna</legend>
                    <div className="grid grid-cols-2 gap-2">
                        {Object.entries(themes).map(
                            ([key, [label, accent]]) => (
                                <label
                                    key={key}
                                    className="flex cursor-pointer items-center gap-2 rounded-md border p-2 text-sm has-checked:border-foreground has-checked:font-semibold"
                                >
                                    <input
                                        type="radio"
                                        name="theme"
                                        value={key}
                                        checked={form.data.theme === key}
                                        onChange={() =>
                                            form.setData('theme', key)
                                        }
                                        className="sr-only"
                                    />
                                    <span
                                        className="size-5 shrink-0 rounded-full"
                                        style={{ backgroundColor: accent }}
                                    />
                                    {label}
                                </label>
                            ),
                        )}
                    </div>
                    <InputError message={form.errors.theme} />
                </fieldset>

                <fieldset className="space-y-3 rounded-lg border p-4">
                    <legend className="px-1 font-medium">Musik undangan</legend>
                    <div className="grid gap-2">
                        <Label htmlFor="audio_track">Pilih lagu</Label>
                        <select
                            id="audio_track"
                            value={form.data.audio_track}
                            onChange={(e) =>
                                form.setData('audio_track', e.target.value)
                            }
                            className="h-9 rounded-md border bg-background px-3 text-sm"
                        >
                            <option value="">Tanpa musik</option>
                            {weddingAudioTracks.map((track) => (
                                <option key={track.id} value={track.id}>
                                    {track.label}
                                </option>
                            ))}
                        </select>
                        <InputError message={form.errors.audio_track} />

                        {selectedAudio && (
                            <>
                                <audio
                                    ref={previewAudio}
                                    src={selectedAudio.src}
                                    preload="none"
                                    onPlay={() => setPreviewingAudio(true)}
                                    onPause={() => setPreviewingAudio(false)}
                                    onEnded={() => setPreviewingAudio(false)}
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="w-fit"
                                    onClick={() => {
                                        const audio = previewAudio.current;
                                        if (!audio) return;

                                        setAudioPreviewError('');
                                        if (audio.paused) {
                                            void audio
                                                .play()
                                                .catch(() =>
                                                    setAudioPreviewError(
                                                        'Pratinjau lagu tidak dapat diputar.',
                                                    ),
                                                );
                                        } else {
                                            audio.pause();
                                        }
                                    }}
                                >
                                    {previewingAudio ? (
                                        <Pause aria-hidden />
                                    ) : (
                                        <Play aria-hidden />
                                    )}
                                    {previewingAudio
                                        ? 'Hentikan pratinjau'
                                        : 'Putar pratinjau'}
                                </Button>
                                {audioPreviewError && (
                                    <p
                                        role="alert"
                                        className="text-sm text-destructive"
                                    >
                                        {audioPreviewError}
                                    </p>
                                )}
                            </>
                        )}
                    </div>
                </fieldset>

                <div className="grid gap-2">
                    <Label htmlFor="animation">Animasi latar</Label>
                    <select
                        id="animation"
                        value={form.data.animation}
                        onChange={(e) =>
                            form.setData('animation', e.target.value)
                        }
                        className="h-9 rounded-md border bg-background px-3 text-sm"
                    >
                        {Object.entries(animations).map(([key, label]) => (
                            <option key={key} value={key}>
                                {label}
                            </option>
                        ))}
                    </select>
                    <InputError message={form.errors.animation} />
                </div>

                <div className="space-y-2" style={themeStyle(form.data.theme)}>
                    <p className="text-sm font-medium">Pratinjau di HP</p>
                    <div className="flex gap-3">
                        <div className="relative aspect-[9/19] w-36 overflow-hidden rounded-2xl border bg-(--soft)">
                            {shown && (
                                <img
                                    src={shown}
                                    alt="Pratinjau layar pertama"
                                    className="size-full object-cover"
                                    style={{
                                        objectPosition:
                                            form.data.cover_position,
                                    }}
                                />
                            )}
                            <WeddingBackdrop
                                animation={form.data.animation}
                                className="absolute top-0 left-0 h-[823px] w-[390px] origin-top-left scale-[0.369]"
                            />
                        </div>
                        <div className="flex aspect-[9/19] w-36 flex-col justify-center gap-2 rounded-2xl border bg-(--soft) p-2 text-center">
                            <div className="space-y-2 rounded-xl border border-(--line) bg-white p-3 text-slate-800">
                                <p className="font-serif text-lg text-(--accent)">
                                    {form.data.groom_name || 'Pria'} &{' '}
                                    {form.data.bride_name || 'Wanita'}
                                </p>
                                <p className="rounded-md bg-(--accent) py-1 text-xs text-white">
                                    Petunjuk arah
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <Button disabled={form.processing || preparing}>
                    {preparing ? 'Menyiapkan foto…' : 'Simpan'}
                </Button>
            </form>

            <div className="max-w-xl p-4">
                {wedding ? (
                    <GalleryManager
                        eventId={event.id}
                        photos={photos}
                        limit={photoLimit}
                    />
                ) : (
                    <p className="text-sm text-muted-foreground">
                        Simpan data undangan dulu untuk menambah foto galeri.
                    </p>
                )}
            </div>
        </>
    );
}

WeddingDetails.layout = {
    breadcrumbs: [{ title: 'Acara', href: events() }],
};

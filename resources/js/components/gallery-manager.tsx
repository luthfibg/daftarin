import { router } from '@inertiajs/react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { compressImage } from '@/lib/compress-image';
import { destroy, store } from '@/routes/events/wedding/photos';

export function GalleryManager({
    eventId,
    photos,
    limit,
}: {
    eventId: number;
    photos: { id: number; url: string }[];
    limit: number;
}) {
    const [busy, setBusy] = useState('');
    const [error, setError] = useState('');

    // Dikirim satu per satu agar tidak melewati batas ukuran unggahan server.
    const upload = async (files: File[]) => {
        setError('');
        const room = limit - photos.length;

        for (const [i, file] of files.slice(0, room).entries()) {
            setBusy(
                `Mengunggah ${i + 1} dari ${Math.min(files.length, room)}…`,
            );

            try {
                const photo = await compressImage(file, 1600);
                const failed = await new Promise<string>((resolve) => {
                    let message = 'Unggahan gagal. Coba lagi.';
                    router.post(
                        store.url(eventId),
                        { photo },
                        {
                            preserveScroll: true,
                            preserveState: true,
                            onSuccess: () => (message = ''),
                            onError: (errors) => (message = errors.photo),
                            onFinish: () => resolve(message),
                        },
                    );
                });

                if (failed) {
                    setError(failed);
                    break;
                }
            } catch {
                setError(
                    `${file.name} tidak bisa diproses. Pakai JPG atau PNG.`,
                );
                break;
            }
        }

        if (files.length > room) {
            setError(`Galeri maksimal ${limit} foto, sisanya tidak diunggah.`);
        }

        setBusy('');
    };

    return (
        <section className="space-y-3 rounded-lg border p-4">
            <h2 className="font-medium">
                Galeri prewed ({photos.length}/{limit})
            </h2>
            <div className="grid grid-cols-3 gap-2">
                {photos.map((photo) => (
                    <div key={photo.id} className="space-y-1">
                        <img
                            src={photo.url}
                            alt="Foto galeri"
                            className="aspect-square w-full rounded-md object-cover"
                        />
                        <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="w-full"
                            disabled={busy !== ''}
                            onClick={() => {
                                if (window.confirm('Hapus foto ini?')) {
                                    router.delete(
                                        destroy.url({
                                            event: eventId,
                                            photo: photo.id,
                                        }),
                                        { preserveScroll: true },
                                    );
                                }
                            }}
                        >
                            Hapus
                        </Button>
                    </div>
                ))}
            </div>
            {photos.length < limit && (
                <Input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    aria-label="Tambah foto galeri"
                    disabled={busy !== ''}
                    onChange={(e) => {
                        const files = Array.from(e.target.files ?? []);
                        e.target.value = '';
                        void upload(files);
                    }}
                />
            )}
            <p role="status" className="text-sm text-muted-foreground">
                {busy}
            </p>
            <InputError message={error} />
        </section>
    );
}

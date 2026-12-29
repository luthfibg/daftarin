import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';

export function WeddingGallery({ photos }: { photos: string[] }) {
    const [open, setOpen] = useState<number | null>(null);
    const move = (step: number) =>
        setOpen((i) =>
            i === null ? i : (i + step + photos.length) % photos.length,
        );

    return (
        <>
            <div className="columns-2 gap-2">
                {photos.map((url, i) => (
                    <button
                        key={url}
                        type="button"
                        onClick={() => setOpen(i)}
                        className="mb-2 block w-full break-inside-avoid overflow-hidden rounded-xl"
                    >
                        <img
                            src={url}
                            alt={`Foto prewed ${i + 1}`}
                            loading="lazy"
                            className="min-h-32 w-full bg-stone-100 object-cover"
                        />
                    </button>
                ))}
            </div>

            <Dialog
                open={open !== null}
                onOpenChange={(value) => !value && setOpen(null)}
            >
                <DialogContent className="max-w-lg bg-white p-3 text-slate-800">
                    <DialogTitle className="text-center text-sm">
                        Foto {(open ?? 0) + 1} dari {photos.length}
                    </DialogTitle>
                    <DialogDescription className="sr-only">
                        Foto prewed mempelai
                    </DialogDescription>
                    {open !== null && (
                        <img
                            src={photos[open]}
                            alt={`Foto prewed ${open + 1}`}
                            className="max-h-[70vh] w-full object-contain"
                        />
                    )}
                    {photos.length > 1 && (
                        <div className="flex justify-between">
                            <Button
                                variant="outline"
                                className="bg-white"
                                onClick={() => move(-1)}
                            >
                                Sebelumnya
                            </Button>
                            <Button
                                variant="outline"
                                className="bg-white"
                                onClick={() => move(1)}
                            >
                                Berikutnya
                            </Button>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}

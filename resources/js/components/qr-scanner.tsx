import type QrScannerType from 'qr-scanner';
import { useEffect, useRef, useState } from 'react';

/** qr-scanner menyembunyikan sebab asli, jadi kamera dicoba langsung. */
async function cameraError() {
    if (!navigator.mediaDevices?.getUserMedia) {
        return 'Aplikasi/browser ini tidak mendukung kamera. Buka lewat Safari atau Chrome, atau ketik kode.';
    }

    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: true,
        });
        stream.getTracks().forEach((track) => track.stop());

        return 'Kamera tersedia tetapi pemindai gagal dimulai. Tutup lalu buka kamera lagi, atau ketik kode.';
    } catch (error) {
        const name = error instanceof Error ? error.name : 'Error';

        if (name === 'NotAllowedError') {
            return 'Izin kamera ditolak. Aktifkan izin Kamera untuk browser ini di pengaturan HP, atau buka lewat Safari. (NotAllowedError)';
        }

        return `Kamera tidak bisa dibuka (${name}). Tutup aplikasi lain yang memakai kamera, atau ketik kode.`;
    }
}

export function QrScanner({ onScan }: { onScan: (text: string) => void }) {
    const video = useRef<HTMLVideoElement>(null);
    const callback = useRef(onScan);
    const [error, setError] = useState('');

    useEffect(() => {
        callback.current = onScan;
    }, [onScan]);

    useEffect(() => {
        let scanner: QrScannerType | null = null;
        let closed = false;
        let done = false;

        // Dimuat hanya saat kamera dibuka.
        import('qr-scanner')
            .then(async ({ default: QrScanner }) => {
                if (closed || !video.current) {
                    return;
                }

                scanner = new QrScanner(
                    video.current,
                    (result) => {
                        if (!done) {
                            done = true;
                            callback.current(result.data);
                        }
                    },
                    {
                        returnDetailedScanResult: true,
                        highlightScanRegion: true,
                        preferredCamera: 'environment',
                    },
                );

                await scanner.start();
            })
            .catch(async () => {
                const message = await cameraError();

                if (!closed) {
                    setError(message);
                }
            });

        return () => {
            closed = true;
            scanner?.destroy();
        };
    }, []);

    return (
        <div className="space-y-2">
            <video
                ref={video}
                className="w-full max-w-sm rounded-lg bg-black"
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
    );
}

import type QrScannerType from 'qr-scanner';
import { useEffect, useRef, useState } from 'react';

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
            .catch(() =>
                setError(
                    'Kamera tidak bisa dibuka. Pastikan memakai HTTPS dan izin kamera diberikan, atau ketik kode.',
                ),
            );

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

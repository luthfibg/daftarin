import { router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { close } from '@/routes/events';

export function CloseCheckInButton({ eventId }: { eventId: number }) {
    return (
        <Button
            variant="destructive"
            onClick={() => {
                if (
                    window.confirm(
                        'Akhiri check-in? Tamu tidak bisa dicatat lagi dan laporan menjadi rekap final.',
                    )
                ) {
                    router.post(close.url(eventId));
                }
            }}
        >
            Akhiri check-in
        </Button>
    );
}

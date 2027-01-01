<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Guest;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** Layar TV di lokasi acara: ucapan selamat datang untuk tamu yang check-in. */
class DisplayController extends Controller
{
    public function show(Event $event): Response
    {
        $wedding = $event->wedding()->first();

        return Inertia::render('events/display', [
            'title' => $wedding === null ? $event->name : "{$wedding->groom_name} & {$wedding->bride_name}",
            'theme' => $wedding->theme ?? 'marun',
            'animation' => $wedding->animation ?? 'none',
            'coverUrl' => $wedding?->cover_path === null ? null : route('events.display.cover', [
                'event' => $event,
                'v' => md5($wedding->cover_path),
            ]),
            'coverPosition' => $wedding->cover_position ?? 'center',
            // Diminta ulang tiap beberapa detik, jadi hanya nama dan waktunya.
            'arrivals' => fn (): array => $event->guests()
                ->whereNotNull('checked_in_recorded_at')
                ->orderByDesc('checked_in_recorded_at')
                ->orderByDesc('id')
                ->limit(30)
                ->get()
                ->map(fn (Guest $guest): array => [
                    'key' => "{$guest->id}-{$guest->checked_in_recorded_at?->getTimestamp()}",
                    'at' => (int) $guest->checked_in_recorded_at?->getTimestamp(),
                    'name' => $guest->name,
                ])
                ->all(),
        ]);
    }

    public function cover(Event $event): StreamedResponse
    {
        $path = $event->wedding()->first()?->cover_path;

        abort_if($path === null || ! Storage::disk('local')->exists($path), 404);

        return Storage::disk('local')->response($path, headers: ['Cache-Control' => 'private, max-age=86400']);
    }
}

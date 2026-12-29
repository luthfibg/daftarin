<?php

namespace App\Http\Controllers;

use App\Http\Requests\Events\WeddingRequest;
use App\Models\Event;
use App\Models\WeddingPhoto;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class WeddingController extends Controller
{
    public function edit(Event $event): Response
    {
        $wedding = $event->wedding()->first();

        return Inertia::render('events/wedding', [
            'event' => $event->only(['id', 'name']),
            'defaults' => [
                'reception_at' => $event->starts_at->format('Y-m-d\TH:i'),
                'reception_place' => $event->venue,
            ],
            'photoLimit' => WeddingPhoto::LIMIT,
            'photos' => $wedding?->photos->map(fn (WeddingPhoto $photo): array => [
                'id' => $photo->id,
                'url' => route('events.wedding.photos.show', [$event, $photo]),
            ])->all() ?? [],
            'appearance' => [
                'theme' => $wedding->theme ?? 'marun',
                'animation' => $wedding->animation ?? 'none',
                'cover_position' => $wedding->cover_position ?? 'center',
            ],
            'wedding' => $wedding === null ? null : [
                ...$wedding->only([
                    'bride_name', 'bride_parents', 'groom_name', 'groom_parents',
                    'akad_place', 'akad_address', 'akad_coordinates',
                    'reception_place', 'reception_address', 'reception_coordinates',
                    'audio_track',
                ]),
                'akad_at' => $wedding->akad_at?->format('Y-m-d\TH:i'),
                'reception_at' => $wedding->reception_at->format('Y-m-d\TH:i'),
            ],
            // Parameter v membuat browser mengambil ulang foto setelah diganti.
            'coverUrl' => $wedding?->cover_path === null ? null : route('events.wedding.cover', [
                'event' => $event,
                'v' => md5($wedding->cover_path),
            ]),
        ]);
    }

    public function update(WeddingRequest $request, Event $event): RedirectResponse
    {
        $wedding = $event->wedding()->first() ?? $event->wedding()->make();
        $wedding->fill($request->safe()->except('cover'));

        $cover = $request->file('cover');
        $old = null;

        if ($cover instanceof UploadedFile) {
            $path = $cover->store("weddings/{$event->id}", 'local');
            abort_if($path === false, 500, 'Foto gagal disimpan.');

            $old = $wedding->cover_path;
            $wedding->cover_path = $path;
        }

        $wedding->save();

        if ($old !== null) {
            Storage::disk('local')->delete($old);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Data undangan disimpan.']);

        return to_route('events.wedding.edit', $event);
    }

    public function cover(Event $event): StreamedResponse
    {
        $path = $event->wedding()->first()?->cover_path;

        abort_if($path === null || ! Storage::disk('local')->exists($path), 404);

        return Storage::disk('local')->response($path, headers: ['Cache-Control' => 'private, max-age=86400']);
    }
}

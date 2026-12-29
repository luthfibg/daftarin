<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\WeddingPhoto;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class WeddingPhotoController extends Controller
{
    public function store(Request $request, Event $event): RedirectResponse
    {
        $request->validate([
            // Foto sudah diperkecil di browser; batas ini pengaman di server.
            'photo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:1024', 'dimensions:max_width=2000,max_height=2000'],
        ]);

        $wedding = $event->wedding()->firstOrFail();

        if ($wedding->photos()->count() >= WeddingPhoto::LIMIT) {
            throw ValidationException::withMessages(['photo' => 'Galeri maksimal '.WeddingPhoto::LIMIT.' foto.']);
        }

        $file = $request->file('photo');
        abort_unless($file instanceof UploadedFile, 422);

        $path = $file->store("weddings/{$event->id}/gallery", 'local');
        abort_if($path === false, 500, 'Foto gagal disimpan.');

        $wedding->photos()->create(['path' => $path]);

        return to_route('events.wedding.edit', $event);
    }

    public function show(Event $event, WeddingPhoto $photo): StreamedResponse
    {
        $this->ensureOwned($event, $photo);

        abort_unless(Storage::disk('local')->exists($photo->path), 404);

        return Storage::disk('local')->response($photo->path, headers: ['Cache-Control' => 'private, max-age=86400']);
    }

    public function destroy(Event $event, WeddingPhoto $photo): RedirectResponse
    {
        $this->ensureOwned($event, $photo);

        $photo->delete();
        Storage::disk('local')->delete($photo->path);

        return to_route('events.wedding.edit', $event);
    }

    private function ensureOwned(Event $event, WeddingPhoto $photo): void
    {
        abort_unless($event->wedding()->whereKey($photo->wedding_id)->exists(), 404);
    }
}

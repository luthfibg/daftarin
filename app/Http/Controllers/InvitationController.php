<?php

namespace App\Http\Controllers;

use App\Enums\OrganizationStatus;
use App\Models\Event;
use App\Models\Guest;
use App\Models\Wedding;
use App\Models\WeddingPhoto;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class InvitationController extends Controller
{
    /** Halaman publik: hanya tampilkan data yang perlu dilihat tamu. */
    public function show(Guest $guest): Response
    {
        $event = $this->event($guest);
        $wedding = $event->wedding()->first();

        $writer = new Writer(new ImageRenderer(new RendererStyle(280, 2), new SvgImageBackEnd));
        $svg = $writer->writeString(route('invitations.show', $guest));

        return Inertia::render('invitation', [
            'event' => [
                'name' => $event->name,
                'venue' => $event->venue,
                'starts_at' => $event->starts_at->format('Y-m-d\TH:i'),
            ],
            'guest' => [
                'name' => $guest->name,
                'companions' => $guest->companions,
                'code' => $guest->code,
            ],
            'qr' => 'data:image/svg+xml;base64,'.base64_encode($svg),
            'wedding' => $wedding === null ? null : $this->wedding($wedding, $event, $guest),
        ]);
    }

    /** Foto sampul hanya bisa diambil lewat kode undangan yang sah. */
    public function cover(Guest $guest): StreamedResponse
    {
        $path = $this->event($guest)->wedding()->first()?->cover_path;

        abort_if($path === null || ! Storage::disk('local')->exists($path), 404);

        return Storage::disk('local')->response($path, headers: ['Cache-Control' => 'private, max-age=86400']);
    }

    public function photo(Guest $guest, WeddingPhoto $photo): StreamedResponse
    {
        $wedding = $this->event($guest)->wedding()->first();

        abort_if($wedding === null || $photo->wedding_id !== $wedding->id || ! Storage::disk('local')->exists($photo->path), 404);

        return Storage::disk('local')->response($photo->path, headers: ['Cache-Control' => 'private, max-age=86400']);
    }

    private function event(Guest $guest): Event
    {
        $event = $guest->event()->first();
        $organization = $event?->organization()->first();

        abort_if($event === null || $organization?->status !== OrganizationStatus::Active, 404);

        return $event;
    }

    /**
     * @return array<string, mixed>
     */
    private function wedding(Wedding $wedding, Event $event, Guest $guest): array
    {
        $sessions = [];

        if ($wedding->akad_at !== null) {
            $sessions[] = [
                'title' => 'Akad Nikah',
                'at' => $wedding->akad_at->format('Y-m-d\TH:i'),
                'place' => $wedding->akad_place,
                'address' => $wedding->akad_address,
                'coordinates' => $wedding->akad_coordinates,
            ];
        }

        $sessions[] = [
            'title' => 'Resepsi',
            'at' => $wedding->reception_at->format('Y-m-d\TH:i'),
            'place' => $wedding->reception_place,
            'address' => $wedding->reception_address,
            'coordinates' => $wedding->reception_coordinates,
        ];

        return [
            ...$wedding->only(['bride_name', 'bride_parents', 'groom_name', 'groom_parents']),
            'timezone' => match ($event->timezone) {
                'Asia/Makassar' => 'WITA',
                'Asia/Jayapura' => 'WIT',
                default => 'WIB',
            },
            'sessions' => $sessions,
            'photos' => $wedding->photos->map(fn (WeddingPhoto $photo): string => route('invitations.photo', [$guest, $photo]))->all(),
            'theme' => $wedding->theme ?? 'marun',
            'animation' => $wedding->animation ?? 'none',
            'cover_position' => $wedding->cover_position ?? 'center',
            'audio_track' => $wedding->audio_track,
            'cover_url' => $wedding->cover_path === null ? null : route('invitations.cover', [
                'guest' => $guest,
                'v' => md5($wedding->cover_path),
            ]),
        ];
    }
}

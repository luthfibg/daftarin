<?php

namespace App\Http\Controllers;

use App\Enums\OrganizationStatus;
use App\Models\Guest;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;
use Inertia\Inertia;
use Inertia\Response;

class InvitationController extends Controller
{
    /** Halaman publik: hanya tampilkan data yang perlu dilihat tamu. */
    public function show(Guest $guest): Response
    {
        $event = $guest->event()->first();
        $organization = $event?->organization()->first();

        abort_if($event === null || $organization?->status !== OrganizationStatus::Active, 404);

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
        ]);
    }
}

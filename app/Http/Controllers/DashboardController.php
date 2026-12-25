<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\Event;
use App\Models\Inquiry;
use App\Models\Organization;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        abort_if($user === null, 403);

        $organization = $user->organization;

        return Inertia::render('dashboard', [
            // Pemilik Platform tidak melihat data acara klien.
            'platform' => $user->role === UserRole::PlatformOwner ? [
                'organizations' => Organization::query()->count(),
                'inquiries' => Inquiry::query()->whereNull('handled_at')->count(),
            ] : null,
            'events' => $organization === null ? [] : $organization->events()
                // Tanggal hari ini menurut WIB.
                ->where('starts_at', '>=', now('Asia/Jakarta')->format('Y-m-d').' 00:00:00')
                ->orderBy('starts_at')
                ->limit(5)
                ->get()
                ->map(fn (Event $event) => [
                    'id' => $event->id,
                    'name' => $event->name,
                    'venue' => $event->venue,
                    'starts_at' => $event->starts_at->format('Y-m-d\TH:i'),
                    'invitations' => $event->guests()->where('is_walk_in', false)->count(),
                    'arrived' => $event->guests()->whereNotNull('checked_in_at')->count(),
                ])
                ->all(),
        ]);
    }
}

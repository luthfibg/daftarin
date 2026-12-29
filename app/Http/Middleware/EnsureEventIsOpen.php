<?php

namespace App\Http\Middleware;

use App\Models\Event;
use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

/** Menolak perubahan data pada acara yang check-in-nya sudah ditutup. */
class EnsureEventIsOpen
{
    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $event = $request->route('event');

        if ($event instanceof Event && $event->closedAt() !== null) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Check-in sudah ditutup. Admin harus membukanya lagi untuk mengubah data.']);

            return $request->routeIs('events.guests.*')
                ? to_route('events.guests.index', $event)
                : to_route('events.checkin.index', $event);
        }

        return $next($request);
    }
}

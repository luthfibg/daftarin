<?php

namespace App\Http\Controllers;

use App\Models\Event;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class EventSettingsController extends Controller
{
    private const TIMEZONES = ['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura'];

    public function edit(Event $event): Response
    {
        return Inertia::render('events/settings', [
            'event' => [
                'id' => $event->id,
                'name' => $event->name,
                'ends_at' => $event->ends_at?->format('Y-m-d\TH:i'),
                'timezone' => $event->timezone ?? 'Asia/Jakarta',
                'auto_close' => (bool) $event->auto_close,
                'closed_at' => $event->closedAt()?->format('d/m/Y H:i'),
            ],
        ]);
    }

    public function update(Request $request, Event $event): RedirectResponse
    {
        $data = $request->validate([
            'auto_close' => ['required', 'boolean'],
            'timezone' => ['required', Rule::in(self::TIMEZONES)],
        ]);

        if ($data['auto_close'] && $event->ends_at === null) {
            throw ValidationException::withMessages(['auto_close' => 'Isi waktu selesai acara terlebih dahulu.']);
        }

        $event->forceFill($data)->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Pengaturan disimpan.']);

        return to_route('events.settings.edit', $event);
    }

    public function close(Event $event): RedirectResponse
    {
        if ($event->closedAt() === null) {
            $event->forceFill(['closed_at' => now($event->timezone ?? 'Asia/Jakarta')->format('Y-m-d H:i:s')])->save();
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Check-in diakhiri. Laporan sudah menjadi rekap final.']);

        return to_route('events.report', $event);
    }

    public function reopen(Event $event): RedirectResponse
    {
        // Otomatis ikut dimatikan agar acara tidak langsung tertutup lagi.
        $event->forceFill(['closed_at' => null, 'auto_close' => false])->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Check-in dibuka lagi. Tutup otomatis dimatikan.']);

        return to_route('events.settings.edit', $event);
    }
}

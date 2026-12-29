<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Guest;
use App\Support\Phone;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CheckInController extends Controller
{
    private const TIME_RULE = 'date_format:Y-m-d\TH:i';

    public function index(Request $request, Event $event): Response
    {
        $search = $request->string('q')->trim()->toString();
        $matches = [];

        if ($search !== '') {
            // Kode yang persis cocok menang atas pencarian nama.
            $exact = $event->guests()->where('code', Str::upper($search))->first();
            $like = '%'.addcslashes($search, '%_\\').'%';

            $found = $exact !== null ? [$exact] : $event->guests()
                ->where(fn ($query) => $query
                    ->where('name', 'like', $like)
                    ->orWhere('phone', 'like', $like))
                ->orderBy('name')
                ->limit(20)
                ->get()
                ->all();

            $matches = array_map(fn (Guest $guest) => [
                'id' => $guest->id,
                'name' => $guest->name,
                'code' => $guest->code,
                'category' => $guest->category,
                'invited' => 1 + $guest->companions,
                'attended' => $guest->attended,
                'checked_in_at' => $guest->checked_in_at?->format('d/m H:i'),
            ], $found);
        }

        $present = $event->guests()->whereNotNull('checked_in_at');

        return Inertia::render('checkin/index', [
            'event' => $event->only(['id', 'name']),
            'search' => $search,
            'matches' => $matches,
            'stats' => [
                'invitations' => $event->guests()->where('is_walk_in', false)->count(),
                'arrived' => (clone $present)->count(),
                'people' => (int) (clone $present)->sum('attended'),
            ],
            'closedAt' => $event->closedAt()?->format('d/m/Y H:i'),
            'canUndo' => $request->user()?->can('update', $event) ?? false,
        ]);
    }

    public function store(Request $request, Event $event, Guest $guest): RedirectResponse
    {
        $data = $request->validate([
            'attended' => ['required', 'integer', 'min:1', 'max:21'],
            'arrived_at' => ['required', self::TIME_RULE],
        ]);

        $updated = $this->record($request, $guest, (int) $data['attended'], $data['arrived_at']);

        Inertia::flash('toast', $updated
            ? ['type' => 'success', 'message' => "{$guest->name} berhasil check-in."]
            : ['type' => 'error', 'message' => "{$guest->name} sudah check-in sebelumnya."]);

        return to_route('events.checkin.index', $event);
    }

    /** Scan QR langsung mencatat hadir sejumlah undangan. */
    public function scan(Request $request, Event $event): RedirectResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:50'],
            'arrived_at' => ['required', self::TIME_RULE],
        ]);

        $code = Str::upper($data['code']);
        $guest = $event->guests()->where('code', $code)->first();

        if ($guest === null) {
            Inertia::flash('scan', ['status' => 'not_found', 'name' => null]);
        } else {
            $updated = $this->record($request, $guest, 1 + $guest->companions, $data['arrived_at']);

            Inertia::flash('scan', ['status' => $updated ? 'success' : 'duplicate', 'name' => $guest->name]);
        }

        return to_route('events.checkin.index', ['event' => $event, 'q' => $code]);
    }

    /** Koreksi jumlah orang, misalnya pendamping tidak ikut datang. */
    public function update(Request $request, Event $event, Guest $guest): RedirectResponse
    {
        $data = $request->validate([
            'attended' => ['required', 'integer', 'min:1', 'max:21'],
        ]);

        abort_if($guest->checked_in_at === null, 404);

        $guest->forceFill(['attended' => $data['attended']])->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => "Jumlah hadir {$guest->name} diubah."]);

        return to_route('events.checkin.index', ['event' => $event, 'q' => $guest->code]);
    }

    public function walkIn(Request $request, Event $event): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'phone' => ['nullable', 'string', 'max:30'],
            'attended' => ['required', 'integer', 'min:1', 'max:21'],
            'arrived_at' => ['required', self::TIME_RULE],
        ]);

        $event->guests()
            ->make([
                'name' => $data['name'],
                'phone' => isset($data['phone']) ? Phone::normalize($data['phone']) : null,
                'companions' => $data['attended'] - 1,
            ])
            ->forceFill([
                'checked_in_at' => str_replace('T', ' ', $data['arrived_at']).':00',
                'attended' => $data['attended'],
                'checked_in_by' => $request->user()?->id,
                'is_walk_in' => true,
            ])
            ->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => "{$data['name']} berhasil check-in."]);

        return to_route('events.checkin.index', $event);
    }

    public function destroy(Event $event, Guest $guest): RedirectResponse
    {
        $guest->forceFill(['checked_in_at' => null, 'attended' => null, 'checked_in_by' => null])->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Check-in dibatalkan.']);

        return to_route('events.checkin.index', $event);
    }

    /** Daftar cadangan untuk dipakai saat internet mati. */
    public function download(Event $event): StreamedResponse
    {
        return response()->streamDownload(function () use ($event) {
            $out = fopen('php://output', 'w');

            if ($out === false) {
                return;
            }

            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, ['kode', 'nama', 'telepon', 'kategori', 'undangan', 'hadir', 'jam datang', 'status', 'keterangan'], ';', '"', '');

            foreach ($event->guests()->orderBy('name')->lazy() as $guest) {
                fputcsv($out, array_map($this->safe(...), [
                    $guest->code,
                    $guest->name,
                    (string) $guest->phone,
                    (string) $guest->category,
                    (string) (1 + $guest->companions),
                    (string) $guest->attended,
                    (string) $guest->checked_in_at?->format('d/m/Y H:i'),
                    $guest->checked_in_at === null ? 'Belum hadir' : 'Hadir',
                    $guest->is_walk_in ? 'Tanpa undangan' : '',
                ]), ';', '"', '');
            }

            fclose($out);
        }, "tamu-acara-{$event->id}.csv", ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    /** Satu perintah UPDATE agar dua petugas tidak bisa mencatat tamu yang sama. */
    private function record(Request $request, Guest $guest, int $attended, string $arrivedAt): bool
    {
        return Guest::query()
            ->whereKey($guest->id)
            ->whereNull('checked_in_at')
            ->update([
                'checked_in_at' => str_replace('T', ' ', $arrivedAt).':00',
                'attended' => $attended,
                'checked_in_by' => $request->user()?->id,
            ]) === 1;
    }

    /** Mencegah isi sel dijalankan sebagai rumus oleh Excel. */
    private function safe(string $value): string
    {
        return preg_match('/^[=+\-@\t\r]/', $value) === 1 ? "'".$value : $value;
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Support\GuestCsv;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class GuestImportController extends Controller
{
    public function show(Event $event): Response
    {
        return $this->page($event);
    }

    public function template(Event $event): StreamedResponse
    {
        return response()->streamDownload(
            function () {
                echo "nama;telepon;email;kategori;pendamping;catatan\r\n";
                echo "Budi Santoso;081234567890;budi@example.com;VIP;1;Keluarga mempelai\r\n";
            },
            'contoh-tamu.csv',
            ['Content-Type' => 'text/csv; charset=UTF-8'],
        );
    }

    public function store(Request $request, Event $event, GuestCsv $csv): Response|RedirectResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'extensions:csv,txt', 'max:1024'],
            'commit' => ['sometimes', 'boolean'],
        ]);

        $file = $request->file('file');
        abort_unless($file instanceof UploadedFile, 422);

        $result = $csv->parse((string) $file->get(), $event);

        if (! $request->boolean('commit')) {
            return $this->page($event, [
                'validCount' => count($result['valid']),
                'sample' => array_slice($result['valid'], 0, 10),
                'skippedCount' => count($result['skipped']),
                'skipped' => array_slice($result['skipped'], 0, 50),
            ]);
        }

        DB::transaction(function () use ($event, $result) {
            foreach ($result['valid'] as $row) {
                $event->guests()->create($row);
            }
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => count($result['valid']).' tamu diimpor.']);

        return to_route('events.guests.index', $event);
    }

    /**
     * @param  array<string, mixed>|null  $preview
     */
    private function page(Event $event, ?array $preview = null): Response
    {
        return Inertia::render('guests/import', [
            'event' => $event->only(['id', 'name']),
            'preview' => $preview,
        ]);
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\Guest;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    public function __invoke(Event $event): Response
    {
        $guests = $event->guests()->orderBy('name')->get();
        $invited = $guests->where('is_walk_in', false);
        $present = $guests->whereNotNull('checked_in_at');
        $absent = $invited->whereNull('checked_in_at');

        $categories = [];

        foreach ($invited->groupBy(fn (Guest $guest) => $guest->category ?: 'Tanpa kategori') as $name => $group) {
            $categories[] = [
                'name' => (string) $name,
                'total' => $group->count(),
                'arrived' => $group->whereNotNull('checked_in_at')->count(),
            ];
        }

        return Inertia::render('reports/show', [
            'event' => $event->only(['id', 'name']),
            'closedAt' => $event->closedAt()?->format('d/m/Y H:i'),
            'stats' => [
                'invitations' => $invited->count(),
                'arrived' => $invited->whereNotNull('checked_in_at')->count(),
                'absent' => $absent->count(),
                'peopleInvited' => $invited->count() + (int) $invited->sum('companions'),
                'peoplePresent' => (int) $present->sum('attended'),
                'walkIns' => $guests->where('is_walk_in', true)->count(),
            ],
            'categories' => $categories,
            'recent' => $present
                ->sortByDesc('checked_in_at')
                ->take(15)
                ->values()
                ->map(fn (Guest $guest) => [
                    'id' => $guest->id,
                    'name' => $guest->name,
                    'time' => $guest->checked_in_at?->format('H:i'),
                    'attended' => $guest->attended,
                ])
                ->all(),
            'absent' => $absent
                ->take(100)
                ->values()
                ->map(fn (Guest $guest) => [
                    'id' => $guest->id,
                    'name' => $guest->name,
                    'category' => $guest->category,
                ])
                ->all(),
        ]);
    }
}

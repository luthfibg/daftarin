<?php

namespace App\Http\Controllers;

use App\Http\Requests\Events\EventRequest;
use App\Models\Event;
use App\Models\Organization;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EventController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('events/index', [
            'events' => $this->organization($request)->events()
                ->orderByDesc('starts_at')
                ->get()
                ->map(fn (Event $event) => $this->data($event)),
            'canManage' => $request->user()?->can('create', Event::class) ?? false,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('events/create');
    }

    public function store(EventRequest $request): RedirectResponse
    {
        $this->organization($request)->events()->create($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Acara dibuat.']);

        return to_route('events.index');
    }

    public function edit(Event $event): Response
    {
        return Inertia::render('events/edit', ['event' => $this->data($event)]);
    }

    public function update(EventRequest $request, Event $event): RedirectResponse
    {
        $event->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Acara diperbarui.']);

        return to_route('events.index');
    }

    public function destroy(Event $event): RedirectResponse
    {
        $event->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Acara dihapus.']);

        return to_route('events.index');
    }

    private function organization(Request $request): Organization
    {
        $organization = $request->user()?->organization;

        abort_if($organization === null, 403);

        return $organization;
    }

    /**
     * @return array<string, bool|int|string|null>
     */
    private function data(Event $event): array
    {
        return [
            'id' => $event->id,
            'name' => $event->name,
            'venue' => $event->venue,
            'starts_at' => $event->starts_at->format('Y-m-d\TH:i'),
            'ends_at' => $event->ends_at?->format('Y-m-d\TH:i'),
            'description' => $event->description,
            'closed' => $event->closedAt() !== null,
        ];
    }
}

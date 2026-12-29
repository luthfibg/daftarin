<?php

namespace App\Http\Controllers;

use App\Http\Requests\Guests\GuestRequest;
use App\Models\Event;
use App\Models\Guest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GuestController extends Controller
{
    public function index(Request $request, Event $event): Response
    {
        $search = $request->string('search')->trim()->toString();
        $like = '%'.addcslashes($search, '%_\\').'%';

        $guests = $event->guests()
            ->when($search !== '', fn ($query) => $query->where(fn ($query) => $query
                ->where('name', 'like', $like)
                ->orWhere('phone', 'like', $like)
                ->orWhere('email', 'like', $like)
                ->orWhere('code', 'like', $like)))
            ->orderBy('name')
            ->orderBy('id')
            ->paginate(25)
            ->withQueryString();

        return Inertia::render('guests/index', [
            'event' => $event->only(['id', 'name']),
            'guests' => array_map(fn (Guest $guest) => $this->data($guest), $guests->items()),
            'total' => $guests->total(),
            'previousUrl' => $guests->previousPageUrl(),
            'nextUrl' => $guests->nextPageUrl(),
            'search' => $search,
            'canManage' => $event->closedAt() === null && ($request->user()?->can('update', $event) ?? false),
            'closed' => $event->closedAt() !== null,
        ]);
    }

    public function create(Event $event): Response
    {
        return Inertia::render('guests/create', ['event' => $event->only(['id', 'name'])]);
    }

    public function store(GuestRequest $request, Event $event): RedirectResponse
    {
        $event->guests()->create($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Tamu ditambahkan.']);

        return to_route('events.guests.index', $event);
    }

    public function edit(Event $event, Guest $guest): Response
    {
        return Inertia::render('guests/edit', [
            'event' => $event->only(['id', 'name']),
            'guest' => $this->data($guest),
        ]);
    }

    public function update(GuestRequest $request, Event $event, Guest $guest): RedirectResponse
    {
        $guest->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Tamu diperbarui.']);

        return to_route('events.guests.index', $event);
    }

    public function destroy(Event $event, Guest $guest): RedirectResponse
    {
        $guest->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Tamu dihapus.']);

        return to_route('events.guests.index', $event);
    }

    /**
     * @return array<string, int|string|null>
     */
    private function data(Guest $guest): array
    {
        return [
            'id' => $guest->id,
            'code' => $guest->code,
            'invitation_url' => route('invitations.show', $guest->code),
            'name' => $guest->name,
            'phone' => $guest->phone,
            'email' => $guest->email,
            'category' => $guest->category,
            'companions' => $guest->companions,
            'notes' => $guest->notes,
        ];
    }
}

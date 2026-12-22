<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\Event;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class EventPolicy
{
    public function create(User $user): bool
    {
        return $user->role === UserRole::ClientAdmin;
    }

    public function view(User $user, Event $event): Response
    {
        return $user->organization_id === $event->organization_id
            ? Response::allow()
            : Response::denyAsNotFound();
    }

    public function update(User $user, Event $event): Response
    {
        // 404, bukan 403, agar keberadaan acara klien lain tidak bocor.
        if ($user->organization_id !== $event->organization_id) {
            return Response::denyAsNotFound();
        }

        return $user->role === UserRole::ClientAdmin ? Response::allow() : Response::deny();
    }

    public function delete(User $user, Event $event): Response
    {
        return $this->update($user, $event);
    }
}

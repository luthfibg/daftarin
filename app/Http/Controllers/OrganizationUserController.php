<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Http\Requests\Organizations\OrganizationUserRequest;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Str;
use Inertia\Inertia;

class OrganizationUserController extends Controller
{
    public function store(OrganizationUserRequest $request, Organization $organization): RedirectResponse
    {
        $data = $request->validated();

        $user = new User($request->safe()->only(['name', 'email', 'password']));
        $user->forceFill([
            'organization_id' => $organization->id,
            'role' => UserRole::from($data['role']),
            'is_active' => true,
        ])->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Akun dibuat.']);

        return to_route('organizations.edit', $organization);
    }

    public function update(OrganizationUserRequest $request, Organization $organization, User $user): RedirectResponse
    {
        $data = $request->validated();

        $user->fill($request->safe()->only(['name', 'email']));
        $user->forceFill([
            'role' => UserRole::from($data['role']),
            'is_active' => $request->boolean('is_active'),
        ]);

        if (! empty($data['password'])) {
            $user->password = $data['password'];
            $user->setRememberToken(Str::random(60));
        }

        $user->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Akun diperbarui.']);

        return to_route('organizations.edit', $organization);
    }
}

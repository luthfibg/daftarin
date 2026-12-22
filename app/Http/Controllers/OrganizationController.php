<?php

namespace App\Http\Controllers;

use App\Enums\OrganizationStatus;
use App\Http\Requests\Organizations\OrganizationRequest;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class OrganizationController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('organizations/index', [
            'organizations' => Organization::query()
                ->withCount('users')
                ->orderBy('name')
                ->get()
                ->map(fn (Organization $organization) => [
                    'id' => $organization->id,
                    'name' => $organization->name,
                    'status' => $organization->status->value,
                    'status_label' => $organization->status->label(),
                    'users_count' => $organization->users_count,
                ]),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('organizations/create');
    }

    public function store(OrganizationRequest $request): RedirectResponse
    {
        $data = $request->safe()->except('status');

        $organization = new Organization($data);
        $organization->slug = $this->uniqueSlug($data['name']);
        $organization->status = OrganizationStatus::Active;
        $organization->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Organisasi dibuat.']);

        return to_route('organizations.edit', $organization);
    }

    public function edit(Organization $organization): Response
    {
        return Inertia::render('organizations/edit', [
            'organization' => [
                'id' => $organization->id,
                'name' => $organization->name,
                'email' => $organization->email,
                'phone' => $organization->phone,
                'address' => $organization->address,
                'status' => $organization->status->value,
            ],
            'users' => $organization->users()
                ->orderBy('name')
                ->get()
                ->map(fn (User $user) => $user->only(['id', 'name', 'email', 'role', 'is_active'])),
        ]);
    }

    public function update(OrganizationRequest $request, Organization $organization): RedirectResponse
    {
        $organization->fill($request->safe()->except('status'));
        $organization->status = OrganizationStatus::from($request->validated('status'));
        $organization->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Organisasi diperbarui.']);

        return to_route('organizations.edit', $organization);
    }

    private function uniqueSlug(string $name): string
    {
        $base = Str::slug($name) ?: 'organisasi';
        $slug = $base;

        for ($i = 2; Organization::withTrashed()->where('slug', $slug)->exists(); $i++) {
            $slug = "{$base}-{$i}";
        }

        return $slug;
    }
}

<?php

namespace Tests\Feature;

use App\Enums\OrganizationStatus;
use App\Enums\UserRole;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrganizationManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_only_the_platform_owner_can_manage_organizations(): void
    {
        $organization = Organization::factory()->create();

        foreach (['clientAdmin', 'usher'] as $state) {
            $user = User::factory()->{$state}($organization)->create();

            $this->actingAs($user)->get(route('organizations.index'))->assertForbidden();
            $this->actingAs($user)->get(route('organizations.edit', $organization))->assertForbidden();
            $this->actingAs($user)
                ->post(route('organizations.store'), ['name' => 'Tidak Boleh'])
                ->assertForbidden();
        }

        $this->actingAs(User::factory()->create())
            ->get(route('organizations.index'))
            ->assertOk();
    }

    public function test_owner_can_create_organizations_with_unique_slugs(): void
    {
        $this->actingAs(User::factory()->create());

        $this->post(route('organizations.store'), ['name' => 'Mitra Acara'])->assertSessionHasNoErrors();
        $this->post(route('organizations.store'), ['name' => 'Mitra Acara'])->assertSessionHasNoErrors();

        $this->assertSame(
            ['mitra-acara', 'mitra-acara-2'],
            Organization::orderBy('id')->pluck('slug')->all(),
        );
    }

    public function test_owner_can_suspend_an_organization(): void
    {
        $organization = Organization::factory()->create();

        $this->actingAs(User::factory()->create())
            ->put(route('organizations.update', $organization), [
                'name' => $organization->name,
                'status' => 'suspended',
            ])
            ->assertSessionHasNoErrors();

        $this->assertSame(OrganizationStatus::Suspended, $organization->refresh()->status);
    }

    public function test_owner_can_create_a_client_account(): void
    {
        $organization = Organization::factory()->create();

        $this->actingAs(User::factory()->create())
            ->post(route('organizations.users.store', $organization), [
                'name' => 'Admin Baru',
                'email' => 'Admin@Example.com',
                'role' => 'client_admin',
                'password' => 'password-rahasia',
            ])
            ->assertSessionHasNoErrors();

        $user = User::where('email', 'admin@example.com')->firstOrFail();

        $this->assertSame($organization->id, $user->organization_id);
        $this->assertSame(UserRole::ClientAdmin, $user->role);
        $this->assertTrue($user->is_active);
    }

    public function test_a_client_account_cannot_be_made_platform_owner(): void
    {
        $organization = Organization::factory()->create();
        $user = User::factory()->usher($organization)->create();

        $this->actingAs(User::factory()->create())
            ->put(route('organizations.users.update', [$organization, $user]), [
                'name' => $user->name,
                'email' => $user->email,
                'role' => 'platform_owner',
                'is_active' => '1',
            ])
            ->assertSessionHasErrors('role');

        $this->assertSame(UserRole::Usher, $user->refresh()->role);
    }

    public function test_an_account_cannot_be_edited_through_another_organization(): void
    {
        $organization = Organization::factory()->create();
        $outsider = User::factory()->usher()->create();

        $this->actingAs(User::factory()->create())
            ->put(route('organizations.users.update', [$organization, $outsider]), [
                'name' => 'Diubah',
                'email' => $outsider->email,
                'role' => 'usher',
                'is_active' => '0',
            ])
            ->assertNotFound();

        $this->assertTrue($outsider->refresh()->is_active);
    }
}

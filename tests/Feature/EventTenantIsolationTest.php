<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class EventTenantIsolationTest extends TestCase
{
    use RefreshDatabase;

    /** @var array<string, string> */
    private array $payload = [
        'name' => 'Resepsi',
        'venue' => 'Gedung Serbaguna',
        'starts_at' => '2027-02-01T10:00',
    ];

    public function test_users_only_see_their_own_events(): void
    {
        $organization = Organization::factory()->create();
        $own = Event::factory()->for($organization)->create();
        Event::factory()->create();

        $this->actingAs(User::factory()->usher($organization)->create())
            ->get(route('events.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('events/index')
                ->has('events', 1)
                ->where('events.0.id', $own->id)
                ->where('canManage', false));
    }

    public function test_admin_cannot_touch_another_organizations_event(): void
    {
        $event = Event::factory()->create(['name' => 'Asli']);
        $this->actingAs(User::factory()->clientAdmin(Organization::factory()->create())->create());

        $this->get(route('events.edit', $event))->assertNotFound();
        $this->put(route('events.update', $event), $this->payload)->assertNotFound();
        $this->delete(route('events.destroy', $event))->assertNotFound();

        $this->assertSame('Asli', $event->refresh()->name);
        $this->assertNotSoftDeleted($event);
    }

    public function test_new_events_always_belong_to_the_admins_organization(): void
    {
        $organization = Organization::factory()->create();
        $other = Organization::factory()->create();

        $this->actingAs(User::factory()->clientAdmin($organization)->create())
            ->post(route('events.store'), [...$this->payload, 'organization_id' => $other->id])
            ->assertSessionHasNoErrors();

        $this->assertSame($organization->id, Event::sole()->organization_id);
    }

    public function test_ushers_and_the_platform_owner_cannot_manage_events(): void
    {
        $organization = Organization::factory()->create();
        $event = Event::factory()->for($organization)->create();

        $this->actingAs(User::factory()->usher($organization)->create());
        $this->post(route('events.store'), $this->payload)->assertForbidden();
        $this->delete(route('events.destroy', $event))->assertForbidden();

        $this->actingAs(User::factory()->create())
            ->get(route('events.index'))
            ->assertForbidden();
    }

    public function test_end_time_must_be_after_start_time(): void
    {
        $this->actingAs(User::factory()->clientAdmin(Organization::factory()->create())->create())
            ->post(route('events.store'), [...$this->payload, 'ends_at' => '2027-02-01T09:00'])
            ->assertSessionHasErrors('ends_at');
    }
}

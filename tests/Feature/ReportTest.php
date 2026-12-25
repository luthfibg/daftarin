<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\Guest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ReportTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_report_counts_invitations_people_and_walk_ins(): void
    {
        $event = Event::factory()->create();
        Guest::factory()->for($event)->create(['companions' => 2])
            ->forceFill(['checked_in_at' => '2027-01-10 09:00:00', 'attended' => 2])->save();
        Guest::factory()->for($event)->create();
        Guest::factory()->for($event)->create()
            ->forceFill(['checked_in_at' => '2027-01-10 09:30:00', 'attended' => 1, 'is_walk_in' => true])->save();

        $this->actingAs(User::factory()->usher($event->organization)->create())
            ->get(route('events.report', $event))
            ->assertInertia(fn (Assert $page) => $page
                ->component('reports/show')
                ->where('stats.invitations', 2)
                ->where('stats.arrived', 1)
                ->where('stats.absent', 1)
                ->where('stats.peopleInvited', 4)
                ->where('stats.peoplePresent', 3)
                ->where('stats.walkIns', 1)
                ->has('recent', 2));
    }

    public function test_other_organizations_cannot_see_reports_or_upcoming_events(): void
    {
        $event = Event::factory()->create(['starts_at' => now()->addMonth()]);
        $outsider = Event::factory()->create(['starts_at' => now()->subYear()]);

        $this->actingAs(User::factory()->clientAdmin($outsider->organization)->create());

        $this->get(route('events.report', $event))->assertNotFound();
        $this->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page->has('events', 0));
    }

    public function test_the_platform_owner_sees_no_client_events(): void
    {
        Event::factory()->create(['starts_at' => now()->addMonth()]);

        $this->actingAs(User::factory()->create())
            ->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('platform.organizations', 1)
                ->has('events', 0));
    }
}

<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\Guest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DisplayTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_screen_lists_checked_in_guests_of_its_own_event_only(): void
    {
        $event = Event::factory()->create();
        $guest = Guest::factory()->for($event)->create(['name' => 'Andi Pratikno']);
        Guest::factory()->for($event)->create();
        $this->actingAs(User::factory()->usher($event->organization)->create());

        $this->post(route('events.checkin.scan', $event), ['code' => $guest->code, 'arrived_at' => '2027-01-10T09:00']);

        $this->get(route('events.display', $event))->assertInertia(fn (Assert $page) => $page
            ->component('events/display')
            ->has('arrivals', 1)
            ->where('arrivals.0.name', 'Andi Pratikno'));

        $this->actingAs(User::factory()->usher(Event::factory()->create()->organization)->create());
        $this->get(route('events.display', $event))->assertNotFound();
        $this->get(route('events.display.cover', $event))->assertNotFound();
    }
}

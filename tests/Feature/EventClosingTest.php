<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\Guest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EventClosingTest extends TestCase
{
    use RefreshDatabase;

    private Event $event;

    protected function setUp(): void
    {
        parent::setUp();

        $this->event = Event::factory()->create(['ends_at' => '2027-01-10 12:00:00']);
    }

    private function admin(Event $event): User
    {
        return User::factory()->clientAdmin($event->organization)->create();
    }

    public function test_a_closed_event_rejects_changes_until_it_is_reopened(): void
    {
        $guest = Guest::factory()->for($this->event)->create();
        $this->actingAs($this->admin($this->event));
        $data = ['attended' => 1, 'arrived_at' => '2027-01-10T09:00'];
        $url = route('events.checkin.store', [$this->event, $guest]);

        $this->post(route('events.close', $this->event))->assertRedirect(route('events.report', $this->event));
        $this->post($url, $data);
        $this->post(route('events.checkin.scan', $this->event), ['code' => $guest->code, 'arrived_at' => '2027-01-10T09:00']);
        $this->post(route('events.checkin.walkin', $this->event), ['name' => 'Susulan'] + $data);
        $this->delete(route('events.guests.destroy', [$this->event, $guest]));

        $this->assertNull($guest->refresh()->checked_in_at);
        $this->assertNotSoftDeleted($guest);
        $this->assertSame(1, $this->event->guests()->count());

        $this->post(route('events.reopen', $this->event));
        $this->post($url, $data);
        $this->assertNotNull($guest->refresh()->checked_in_at);
    }

    public function test_automatic_closing_is_off_by_default_and_follows_the_event_time_zone(): void
    {
        $this->actingAs($this->admin($this->event));

        // 12:30 WIB, sudah lewat waktu selesai.
        $this->travelTo('2027-01-10 05:30:00');
        $this->assertNull($this->event->refresh()->closedAt());

        $settings = route('events.settings.update', $this->event);
        $this->put($settings, ['auto_close' => true, 'timezone' => 'Asia/Jakarta'])->assertSessionHasNoErrors();
        $this->assertNotNull($this->event->refresh()->closedAt());

        // Dibuka lagi: tidak boleh langsung tertutup.
        $this->post(route('events.reopen', $this->event));
        $this->assertNull($this->event->refresh()->closedAt());

        // 11:30 WIB, belum waktunya; 12:30 WITA, sudah waktunya.
        $this->travelTo('2027-01-10 04:30:00');
        $this->put($settings, ['auto_close' => true, 'timezone' => 'Asia/Jakarta']);
        $this->assertNull($this->event->refresh()->closedAt());
        $this->put($settings, ['auto_close' => true, 'timezone' => 'Asia/Makassar']);
        $this->assertNotNull($this->event->refresh()->closedAt());
    }

    public function test_only_the_owning_client_admin_can_close(): void
    {
        $this->actingAs(User::factory()->usher($this->event->organization)->create())
            ->post(route('events.close', $this->event))
            ->assertForbidden();

        $this->actingAs($this->admin(Event::factory()->create()))
            ->post(route('events.close', $this->event))
            ->assertNotFound();

        $this->assertNull($this->event->refresh()->closedAt());
    }
}

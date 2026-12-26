<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\Guest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CheckInTest extends TestCase
{
    use RefreshDatabase;

    private Event $event;

    protected function setUp(): void
    {
        parent::setUp();

        $this->event = Event::factory()->create();
    }

    private function usher(Event $event): User
    {
        return User::factory()->usher($event->organization)->create();
    }

    public function test_a_guest_can_only_be_checked_in_once(): void
    {
        $guest = Guest::factory()->for($this->event)->create(['companions' => 1]);
        $this->actingAs($this->usher($this->event));
        $url = route('events.checkin.store', [$this->event, $guest]);

        $this->post($url, ['attended' => 2, 'arrived_at' => '2027-01-10T09:15'])->assertSessionHasNoErrors();
        $this->post($url, ['attended' => 1, 'arrived_at' => '2027-01-10T10:00']);

        $guest->refresh();
        $this->assertSame(2, $guest->attended);
        $this->assertSame('09:15', $guest->checked_in_at?->format('H:i'));
    }

    public function test_other_organizations_and_other_events_are_blocked(): void
    {
        $guest = Guest::factory()->for($this->event)->create();
        $data = ['attended' => 1, 'arrived_at' => '2027-01-10T09:00'];
        $otherEvent = Event::factory()->create();

        $this->actingAs($this->usher($otherEvent));
        $this->get(route('events.checkin.index', $this->event))->assertNotFound();
        $this->get(route('events.checkin.download', $this->event))->assertNotFound();
        $this->post(route('events.checkin.store', [$this->event, $guest]), $data)->assertNotFound();
        $this->post(route('events.checkin.store', [$otherEvent, $guest]), $data)->assertNotFound();

        $this->assertNull($guest->refresh()->checked_in_at);
    }

    public function test_scanning_records_attendance_once_and_the_count_can_be_corrected(): void
    {
        $guest = Guest::factory()->for($this->event)->create(['companions' => 2]);
        $this->actingAs($this->usher($this->event));
        $url = route('events.checkin.scan', $this->event);

        $this->post($url, ['code' => strtolower($guest->code), 'arrived_at' => '2027-01-10T09:15'])
            ->assertSessionHasNoErrors();
        $this->post($url, ['code' => $guest->code, 'arrived_at' => '2027-01-10T10:00']);

        $guest->refresh();
        $this->assertSame(3, $guest->attended);
        $this->assertSame('09:15', $guest->checked_in_at?->format('H:i'));

        $this->patch(route('events.checkin.update', [$this->event, $guest]), ['attended' => 1])
            ->assertSessionHasNoErrors();
        $this->assertSame(1, $guest->refresh()->attended);
    }

    public function test_scanning_does_not_cross_events_or_organizations(): void
    {
        $guest = Guest::factory()->create();
        $data = ['code' => $guest->code, 'arrived_at' => '2027-01-10T09:00'];

        $this->actingAs($this->usher($this->event))
            ->post(route('events.checkin.scan', $this->event), $data);
        $this->post(route('events.checkin.scan', $guest->event), $data)->assertNotFound();
        $this->patch(route('events.checkin.update', [$guest->event, $guest]), ['attended' => 2])
            ->assertNotFound();

        $this->assertNull($guest->refresh()->checked_in_at);
    }

    public function test_walk_ins_are_recorded(): void
    {
        $this->actingAs($this->usher($this->event))
            ->post(route('events.checkin.walkin', $this->event), [
                'name' => 'Tamu Mendadak',
                'attended' => 3,
                'arrived_at' => '2027-01-10T09:00',
            ])
            ->assertSessionHasNoErrors();

        $guest = Guest::sole();
        $this->assertTrue($guest->is_walk_in);
        $this->assertSame(3, $guest->attended);
    }

    public function test_ushers_cannot_cancel_a_check_in(): void
    {
        $guest = Guest::factory()->for($this->event)->create();

        $this->actingAs($this->usher($this->event))
            ->delete(route('events.checkin.destroy', [$this->event, $guest]))
            ->assertForbidden();
    }

    public function test_the_backup_list_neutralizes_spreadsheet_formulas(): void
    {
        Guest::factory()->for($this->event)->create(['name' => '=1+1']);

        $content = $this->actingAs($this->usher($this->event))
            ->get(route('events.checkin.download', $this->event))
            ->assertOk()
            ->streamedContent();

        $this->assertStringContainsString("'=1+1", $content);
    }
}

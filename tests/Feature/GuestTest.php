<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\Guest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class GuestTest extends TestCase
{
    use RefreshDatabase;

    private Event $event;

    protected function setUp(): void
    {
        parent::setUp();

        $this->event = Event::factory()->create();
    }

    private function admin(?Event $event = null): User
    {
        return User::factory()->clientAdmin(($event ?? $this->event)->organization)->create();
    }

    private function csv(string $content): UploadedFile
    {
        return UploadedFile::fake()->createWithContent('tamu.csv', $content);
    }

    public function test_other_organizations_cannot_reach_the_guest_list(): void
    {
        $guest = Guest::factory()->for($this->event)->create();
        $this->actingAs($this->admin(Event::factory()->create()));

        $this->get(route('events.guests.index', $this->event))->assertNotFound();
        $this->post(route('events.guests.store', $this->event), ['name' => 'X', 'companions' => 0])->assertNotFound();
        $this->post(route('events.guests.process', $this->event), ['file' => $this->csv("nama\nX\n"), 'commit' => 1])->assertNotFound();
        $this->delete(route('events.guests.destroy', [$this->event, $guest]))->assertNotFound();

        $this->assertSame(1, Guest::count());
    }

    public function test_a_guest_cannot_be_reached_through_another_event(): void
    {
        $outsider = Guest::factory()->create();

        $this->actingAs($this->admin())
            ->delete(route('events.guests.destroy', [$this->event, $outsider]))
            ->assertNotFound();

        $this->assertNotSoftDeleted($outsider);
    }

    public function test_ushers_can_search_but_not_change_guests(): void
    {
        Guest::factory()->for($this->event)->create(['name' => 'Siti Aminah']);
        Guest::factory()->for($this->event)->create(['name' => 'Budi']);
        $this->actingAs(User::factory()->usher($this->event->organization)->create());

        $this->get(route('events.guests.index', [$this->event, 'search' => 'siti']))
            ->assertInertia(fn (Assert $page) => $page
                ->component('guests/index')
                ->has('guests', 1)
                ->where('canManage', false));

        $this->post(route('events.guests.store', $this->event), ['name' => 'X', 'companions' => 0])
            ->assertForbidden();
    }

    public function test_phone_numbers_are_normalized(): void
    {
        $this->actingAs($this->admin())
            ->post(route('events.guests.store', $this->event), [
                'name' => 'Budi',
                'phone' => '+62 812-3456-7890',
                'companions' => 1,
            ])
            ->assertSessionHasNoErrors();

        $this->assertSame('081234567890', Guest::sole()->phone);
    }

    public function test_import_previews_first_then_saves_only_valid_unique_rows(): void
    {
        Guest::factory()->for($this->event)->create(['name' => 'Lama', 'phone' => '081111111111']);
        $content = "\u{FEFF}nama;telepon;pendamping\n"
            ."Budi;81234567890;1\n"
            ."Lama;081111111111;0\n"
            .";081222222222;0\n"
            ."Ani;;\n"
            ."Ani;;\n";
        $this->actingAs($this->admin());

        $this->post(route('events.guests.process', $this->event), ['file' => $this->csv($content)])
            ->assertInertia(fn (Assert $page) => $page
                ->where('preview.validCount', 2)
                ->where('preview.skippedCount', 3));
        $this->assertSame(1, Guest::count());

        $this->post(route('events.guests.process', $this->event), ['file' => $this->csv($content), 'commit' => 1])
            ->assertRedirect(route('events.guests.index', $this->event));
        $this->assertSame(3, Guest::count());
        $this->assertDatabaseHas('guests', ['name' => 'Budi', 'phone' => '081234567890']);
    }

    public function test_the_import_template_downloads_as_csv(): void
    {
        $this->actingAs($this->admin())
            ->get(route('events.guests.template', $this->event))
            ->assertOk()
            ->assertDownload('contoh-tamu.csv')
            ->assertHeader('Content-Type', 'text/csv; charset=UTF-8');
    }

    public function test_import_requires_the_name_column(): void
    {
        $this->actingAs($this->admin())
            ->post(route('events.guests.process', $this->event), ['file' => $this->csv("telepon\n0812\n")])
            ->assertSessionHasErrors('file');
    }
}

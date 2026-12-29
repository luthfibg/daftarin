<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class WeddingTest extends TestCase
{
    use RefreshDatabase;

    private Event $event;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('local');
        $this->event = Event::factory()->create();
    }

    /**
     * @return array<string, mixed>
     */
    private function data(): array
    {
        return [
            'bride_name' => 'Sari',
            'groom_name' => 'Budi',
            'reception_at' => '2027-01-10T11:00',
            'reception_place' => 'Gedung Serbaguna',
            'reception_coordinates' => '-6.914744, 107.609810',
        ];
    }

    /** PNG 1x1 asli, agar tidak membutuhkan ekstensi GD. */
    private function photo(): UploadedFile
    {
        return UploadedFile::fake()->createWithContent('foto.png', (string) base64_decode(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        ));
    }

    public function test_a_client_admin_saves_wedding_details_and_replaces_the_cover(): void
    {
        $this->actingAs(User::factory()->clientAdmin($this->event->organization)->create());
        $url = route('events.wedding.update', $this->event);

        $this->post($url, $this->data() + ['cover' => $this->photo()])->assertSessionHasNoErrors();
        $first = (string) $this->event->wedding()->firstOrFail()->cover_path;

        $this->post($url, ['bride_name' => 'Sari Dewi', 'cover' => $this->photo()] + $this->data());
        $wedding = $this->event->wedding()->firstOrFail();

        $this->assertSame('Sari Dewi', $wedding->bride_name);
        $this->assertDatabaseCount('weddings', 1);
        Storage::disk('local')->assertMissing($first);
        Storage::disk('local')->assertExists((string) $wedding->cover_path);
        $this->get(route('events.wedding.cover', $this->event))->assertOk();
        $this->get(route('events.wedding.edit', $this->event))->assertOk();
    }

    public function test_invalid_coordinates_and_non_images_are_rejected(): void
    {
        $this->actingAs(User::factory()->clientAdmin($this->event->organization)->create())
            ->post(route('events.wedding.update', $this->event), [
                'reception_coordinates' => '200, 500',
                'akad_place' => 'Masjid',
                'cover' => UploadedFile::fake()->createWithContent('foto.jpg', '<?php echo 1;'),
            ] + $this->data())
            ->assertSessionHasErrors(['reception_coordinates', 'akad_at', 'cover']);

        $this->assertDatabaseCount('weddings', 0);
    }

    public function test_ushers_and_other_organizations_have_no_access(): void
    {
        $this->actingAs(User::factory()->usher($this->event->organization)->create())
            ->post(route('events.wedding.update', $this->event), $this->data())
            ->assertForbidden();

        $this->actingAs(User::factory()->clientAdmin(Event::factory()->create()->organization)->create());
        $this->get(route('events.wedding.edit', $this->event))->assertNotFound();
        $this->get(route('events.wedding.cover', $this->event))->assertNotFound();
        $this->post(route('events.wedding.update', $this->event), $this->data())->assertNotFound();

        $this->assertDatabaseCount('weddings', 0);
    }
}

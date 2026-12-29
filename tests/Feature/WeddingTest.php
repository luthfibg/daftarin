<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\Guest;
use App\Models\User;
use App\Models\WeddingPhoto;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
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

    public function test_guests_see_the_wedding_invitation_and_cover_by_their_code(): void
    {
        $guest = Guest::factory()->for($this->event)->create();
        $page = route('invitations.show', $guest->code);
        $cover = route('invitations.cover', $guest->code);

        $this->get($page)->assertInertia(fn (Assert $page) => $page->where('wedding', null));
        $this->get($cover)->assertNotFound();

        $this->actingAs(User::factory()->clientAdmin($this->event->organization)->create())
            ->post(route('events.wedding.update', $this->event), $this->data() + ['cover' => $this->photo()]);
        auth()->logout();

        $this->get($page)->assertInertia(fn (Assert $page) => $page
            ->where('wedding.bride_name', 'Sari')
            ->has('wedding.sessions', 1)
            ->where('wedding.sessions.0.title', 'Resepsi')
            ->missing('wedding.cover_path'));
        $this->get($cover)->assertOk();
        $this->get(route('invitations.cover', 'TIDAKADA'))->assertNotFound();

        $this->event->delete();
        $this->get($cover)->assertNotFound();
    }

    public function test_the_theme_is_saved_and_unknown_themes_are_rejected(): void
    {
        $guest = Guest::factory()->for($this->event)->create();
        $this->actingAs(User::factory()->clientAdmin($this->event->organization)->create());
        $url = route('events.wedding.update', $this->event);

        $this->post($url, ['theme' => 'sage', 'cover_position' => 'left', 'animation' => 'snow'] + $this->data())
            ->assertSessionHasNoErrors();
        $this->post($url, ['theme' => 'neon'] + $this->data())->assertSessionHasErrors('theme');
        $this->post($url, ['animation' => 'confetti'] + $this->data())->assertSessionHasErrors('animation');

        $this->get(route('invitations.show', $guest->code))->assertInertia(fn (Assert $page) => $page
            ->where('wedding.theme', 'sage')
            ->where('wedding.animation', 'snow')
            ->where('wedding.cover_position', 'left'));
    }

    public function test_the_selected_audio_track_is_saved_and_shared_with_guests(): void
    {
        $guest = Guest::factory()->for($this->event)->create();
        $this->actingAs(User::factory()->clientAdmin($this->event->organization)->create());
        $url = route('events.wedding.update', $this->event);

        $this->post($url, ['audio_track' => 'indonesia_akad_payung_teduh'] + $this->data())
            ->assertSessionHasNoErrors();
        $this->assertSame(
            'indonesia_akad_payung_teduh',
            $this->event->wedding()->firstOrFail()->audio_track,
        );
        $this->get(route('events.wedding.edit', $this->event))->assertInertia(fn (Assert $page) => $page
            ->where('wedding.audio_track', 'indonesia_akad_payung_teduh'));
        $this->get(route('invitations.show', $guest->code))->assertInertia(fn (Assert $page) => $page
            ->where('wedding.audio_track', 'indonesia_akad_payung_teduh'));

        $this->post($url, ['audio_track' => 'unknown-track'] + $this->data())
            ->assertSessionHasErrors('audio_track');

        $this->post($url, ['audio_track' => ''] + $this->data())->assertSessionHasNoErrors();
        $this->assertNull($this->event->wedding()->firstOrFail()->audio_track);
    }

    public function test_the_gallery_is_limited_and_private_to_its_event(): void
    {
        $admin = User::factory()->clientAdmin($this->event->organization)->create();
        $guest = Guest::factory()->for($this->event)->create();
        $stranger = Guest::factory()->create();
        $this->actingAs($admin)->post(route('events.wedding.update', $this->event), $this->data());
        $url = route('events.wedding.photos.store', $this->event);

        for ($i = 0; $i < WeddingPhoto::LIMIT; $i++) {
            $this->post($url, ['photo' => $this->photo()])->assertSessionHasNoErrors();
        }
        $this->post($url, ['photo' => $this->photo()])->assertSessionHasErrors('photo');
        $this->assertDatabaseCount('wedding_photos', WeddingPhoto::LIMIT);

        $photo = WeddingPhoto::query()->firstOrFail();
        $this->get(route('invitations.photo', [$guest->code, $photo]))->assertOk();
        $this->get(route('invitations.photo', [$stranger->code, $photo]))->assertNotFound();
        $this->get(route('invitations.show', $guest->code))->assertInertia(
            fn (Assert $page) => $page->has('wedding.photos', WeddingPhoto::LIMIT),
        );

        $this->actingAs(User::factory()->clientAdmin($stranger->event->organization)->create());
        $this->delete(route('events.wedding.photos.destroy', [$this->event, $photo]))->assertNotFound();
        $this->delete(route('events.wedding.photos.destroy', [$stranger->event, $photo]))->assertNotFound();

        $this->actingAs($admin)->delete(route('events.wedding.photos.destroy', [$this->event, $photo]));
        $this->assertModelMissing($photo);
        Storage::disk('local')->assertMissing($photo->path);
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

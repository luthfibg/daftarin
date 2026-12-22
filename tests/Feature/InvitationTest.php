<?php

namespace Tests\Feature;

use App\Enums\OrganizationStatus;
use App\Models\Guest;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class InvitationTest extends TestCase
{
    use RefreshDatabase;

    public function test_each_guest_gets_a_unique_code(): void
    {
        $codes = Guest::factory()->count(5)->create()->pluck('code');

        $this->assertCount(5, $codes->unique());
        $this->assertMatchesRegularExpression('/^[A-Z2-9]{10}$/', $codes->first());
    }

    public function test_the_public_invitation_hides_contact_details(): void
    {
        $guest = Guest::factory()->create(['phone' => '081234567890']);

        $this->get(route('invitations.show', $guest->code))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('invitation')
                ->where('guest.code', $guest->code)
                ->missing('guest.phone')
                ->missing('guest.email'));
    }

    public function test_invalid_deleted_or_suspended_invitations_are_not_found(): void
    {
        $this->get('/u/TIDAKADA22')->assertNotFound();

        $deleted = Guest::factory()->create();
        $deleted->delete();
        $this->get(route('invitations.show', $deleted->code))->assertNotFound();

        $guest = Guest::factory()->create();
        $guest->event?->organization?->forceFill(['status' => OrganizationStatus::Suspended])->save();
        $this->get(route('invitations.show', $guest->code))->assertNotFound();
    }
}

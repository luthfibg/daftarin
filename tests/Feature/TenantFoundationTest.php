<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Database\Eloquent\MassAssignmentException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class TenantFoundationTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function factory_menetapkan_peran_dan_organisasi(): void
    {
        $org = Organization::factory()->create();
        $admin = User::factory()->clientAdmin($org)->create();
        $owner = User::factory()->platformOwner()->create();

        $this->assertSame(UserRole::ClientAdmin, $admin->role);
        $this->assertTrue($admin->organization->is($org));
        $this->assertTrue($admin->isClientAdmin());
        $this->assertNull($owner->organization_id);
        $this->assertTrue($owner->isPlatformOwner());
    }

    #[Test]
    public function mass_assignment_tidak_bisa_mengisi_peran_dan_organisasi(): void
    {
        try {
            $user = new User([
                'name' => 'X',
                'email' => 'x@example.com',
                'password' => 'kata-sandi-panjang-123',
                'role' => UserRole::PlatformOwner->value,
                'organization_id' => 99,
            ]);
        } catch (MassAssignmentException) {
            // Mode strict aktif: percobaan ditolak, itu juga hasil yang benar.
            $this->assertTrue(true);

            return;
        }

        $this->assertNotSame(UserRole::PlatformOwner, $user->role);
        $this->assertNull($user->organization_id);
    }

    #[Test]
    public function perintah_membuat_pemilik_platform(): void
    {
        $this->artisan('daftarin:create-owner', [
            'email' => 'owner@daftarin.test',
            'name' => 'Pemilik Platform',
        ])
            ->expectsQuestion('Kata sandi (min. 12 karakter)', 'kata-sandi-panjang-123')
            ->assertSuccessful();

        $this->assertDatabaseHas('users', [
            'email' => 'owner@daftarin.test',
            'role' => 'platform_owner',
            'organization_id' => null,
        ]);
    }
}

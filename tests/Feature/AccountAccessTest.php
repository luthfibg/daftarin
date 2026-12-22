<?php

namespace Tests\Feature;

use App\Enums\OrganizationStatus;
use App\Enums\UserRole;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class AccountAccessTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function pemilik_platform_aktif_boleh_masuk(): void
    {
        $this->assertTrue(User::factory()->platformOwner()->create()->canAccessApplication());
    }

    #[Test]
    public function akun_nonaktif_ditolak(): void
    {
        $owner = User::factory()->platformOwner()->create(['is_active' => false]);

        $this->assertFalse($owner->canAccessApplication());
    }

    #[Test]
    public function admin_dengan_organisasi_aktif_boleh_masuk(): void
    {
        $admin = User::factory()->clientAdmin(Organization::factory()->create())->create();

        $this->assertTrue($admin->canAccessApplication());
    }

    #[Test]
    public function organisasi_ditangguhkan_ditolak(): void
    {
        $org = Organization::factory()->create(['status' => OrganizationStatus::Suspended]);
        $admin = User::factory()->clientAdmin($org)->create();

        $this->assertFalse($admin->canAccessApplication());
    }

    #[Test]
    public function organisasi_terhapus_ditolak(): void
    {
        $org = Organization::factory()->create();
        $usher = User::factory()->usher($org)->create();
        $org->delete();

        $this->assertFalse($usher->fresh()->canAccessApplication());
    }

    #[Test]
    public function non_pemilik_tanpa_organisasi_ditolak(): void
    {
        $user = User::factory()->state([
            'role' => UserRole::Usher,
            'organization_id' => null,
        ])->create();

        $this->assertFalse($user->canAccessApplication());
    }

    #[Test]
    public function akun_nonaktif_tidak_bisa_login(): void
    {
        $user = User::factory()->create(['is_active' => false]);

        $response = $this->post(route('login'), [
            'email' => $user->email,
            'password' => 'password',
        ]);

        $this->assertGuest();
        $response->assertSessionHasErrors('email');
    }

    #[Test]
    public function sesi_berakhir_saat_akun_dinonaktifkan(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->get(route('dashboard'))->assertOk();

        $user->forceFill(['is_active' => false])->save();

        $this->get(route('dashboard'))->assertRedirect(route('login'));
        $this->assertGuest();
    }
}

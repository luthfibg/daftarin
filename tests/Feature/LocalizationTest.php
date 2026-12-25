<?php

namespace Tests\Feature;

use Tests\TestCase;

class LocalizationTest extends TestCase
{
    public function test_messages_are_available_in_indonesian(): void
    {
        app()->setLocale('id');

        $this->assertSame('Email atau kata sandi salah.', __('auth.failed'));
        $this->assertSame('Nama wajib diisi.', validator([], ['name' => 'required'])->errors()->first());
        $this->assertSame('Profil diperbarui.', __('Profile updated.'));
    }
}

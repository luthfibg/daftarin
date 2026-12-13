<?php

namespace App\Console\Commands;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Console\Command;

class CreatePlatformOwner extends Command
{
    protected $signature = 'daftarin:create-owner {email} {name}';

    protected $description = 'Buat akun Pemilik Platform';

    public function handle(): int
    {
        $email = (string) $this->argument('email');

        if (User::where('email', $email)->exists()) {
            $this->error('Email sudah terdaftar.');

            return self::FAILURE;
        }

        $password = (string) $this->secret('Kata sandi (min. 12 karakter)');

        if (strlen($password) < 12) {
            $this->error('Kata sandi terlalu pendek.');

            return self::FAILURE;
        }

        $user = new User([
            'name' => $this->argument('name'),
            'email' => $email,
            'password' => $password,
        ]);

        $user->forceFill([
            'role' => UserRole::PlatformOwner,
            'is_active' => true,
            'email_verified_at' => now(),
        ])->save();

        $this->info('Akun Pemilik Platform dibuat.');

        return self::SUCCESS;
    }
}

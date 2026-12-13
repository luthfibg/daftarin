<?php

namespace App\Enums;

enum UserRole: string
{
    case PlatformOwner = 'platform_owner';
    case ClientAdmin = 'client_admin';
    case Usher = 'usher';

    public function label(): string
    {
        return match ($this) {
            self::PlatformOwner => 'Pemilik Platform',
            self::ClientAdmin => 'Admin Klien',
            self::Usher => 'Petugas',
        };
    }
}

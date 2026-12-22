<?php

namespace App\Support;

class Phone
{
    /** Menyeragamkan nomor: +62/62/8... menjadi 08... */
    public static function normalize(string $value): string
    {
        $phone = (string) preg_replace('/[\s().-]+/', '', $value);
        $phone = (string) preg_replace('/^\+?62/', '0', $phone);

        // Excel sering membuang angka nol di depan.
        return str_starts_with($phone, '8') ? '0'.$phone : $phone;
    }
}

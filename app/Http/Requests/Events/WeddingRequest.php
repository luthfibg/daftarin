<?php

namespace App\Http\Requests\Events;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class WeddingRequest extends FormRequest
{
    /** Harus sama dengan daftar di resources/js/lib/wedding-themes.ts. */
    public const THEMES = ['marun', 'sage', 'navy', 'dusty', 'terracotta', 'lavender', 'emerald', 'mocha'];

    /** Harus sama dengan daftar di resources/js/components/wedding-backdrop.tsx. */
    public const ANIMATIONS = ['none', 'petals', 'snow', 'leaves', 'stars', 'lanterns', 'fireflies'];

    /** Harus sama dengan daftar di resources/js/lib/wedding-audio.ts. */
    public const AUDIO_TRACKS = [
        'indonesia_akad_payung_teduh',
        'indonesia_kita_bikin_romantis',
        'indonesia_lagu_pernikahan_kita',
        'indonesia_nanti_kita_seperti_ini',
        'indonesia_alamak',
        'manca_ordinary',
        'manca_i_think_they_call_this_love',
        'manca_youll_be_in_my_heart',
        'manca_die_with_a_smile',
        'manca_i_get_to_love_you',
    ];

    /**
     * Otorisasi dilakukan oleh middleware "can" pada rute.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $coordinates = ['nullable', 'string', 'max:50', function (string $attribute, mixed $value, Closure $fail): void {
            $valid = is_string($value)
                && preg_match('/^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/', $value, $match) === 1
                && abs((float) $match[1]) <= 90
                && abs((float) $match[2]) <= 180;

            if (! $valid) {
                $fail('Isi koordinat seperti -6.914744, 107.609810.');
            }
        }];

        return [
            'theme' => ['sometimes', 'required', Rule::in(self::THEMES)],
            'animation' => ['sometimes', 'required', Rule::in(self::ANIMATIONS)],
            'audio_track' => ['nullable', 'string', Rule::in(self::AUDIO_TRACKS)],
            'cover_position' => ['sometimes', 'required', Rule::in(['left', 'center', 'right'])],
            'bride_name' => ['required', 'string', 'max:100'],
            'bride_parents' => ['nullable', 'string', 'max:200'],
            'groom_name' => ['required', 'string', 'max:100'],
            'groom_parents' => ['nullable', 'string', 'max:200'],
            'akad_at' => ['nullable', 'required_with:akad_place', 'date_format:Y-m-d\TH:i'],
            'akad_place' => ['nullable', 'required_with:akad_at', 'string', 'max:200'],
            'akad_address' => ['nullable', 'string', 'max:300'],
            'akad_coordinates' => $coordinates,
            'reception_at' => ['required', 'date_format:Y-m-d\TH:i'],
            'reception_place' => ['required', 'string', 'max:200'],
            'reception_address' => ['nullable', 'string', 'max:300'],
            'reception_coordinates' => $coordinates,
            // Foto sudah diperkecil di browser; batas ini pengaman di server.
            'cover' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:1024', 'dimensions:max_width=2000,max_height=2000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'akad_at.required_with' => 'Isi waktu akad.',
            'akad_place.required_with' => 'Isi tempat akad.',
        ];
    }
}

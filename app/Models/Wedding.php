<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $event_id
 * @property string $bride_name
 * @property string|null $bride_parents
 * @property string $groom_name
 * @property string|null $groom_parents
 * @property CarbonImmutable|null $akad_at
 * @property string|null $akad_place
 * @property string|null $akad_address
 * @property string|null $akad_coordinates
 * @property CarbonImmutable $reception_at
 * @property string $reception_place
 * @property string|null $reception_address
 * @property string|null $reception_coordinates
 * @property string|null $cover_path
 * @property string|null $theme
 * @property string|null $animation
 * @property string|null $cover_position
 * @property string|null $audio_track
 */
#[Fillable([
    'bride_name', 'bride_parents', 'groom_name', 'groom_parents',
    'akad_at', 'akad_place', 'akad_address', 'akad_coordinates',
    'reception_at', 'reception_place', 'reception_address', 'reception_coordinates',
    'theme', 'cover_position', 'animation', 'audio_track',
])]
class Wedding extends Model
{
    /**
     * @return HasMany<WeddingPhoto, $this>
     */
    public function photos(): HasMany
    {
        return $this->hasMany(WeddingPhoto::class)->orderBy('id');
    }

    protected function casts(): array
    {
        return ['akad_at' => 'datetime', 'reception_at' => 'datetime'];
    }
}

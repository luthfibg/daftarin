<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Database\Factories\GuestFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @property int $id
 * @property int $event_id
 * @property string $code
 * @property string $name
 * @property string|null $phone
 * @property string|null $email
 * @property string|null $category
 * @property int $companions
 * @property CarbonImmutable|null $checked_in_recorded_at
 * @property string|null $notes
 * @property CarbonImmutable|null $checked_in_at
 * @property int|null $attended
 * @property int|null $checked_in_by
 * @property bool $is_walk_in
 */
#[Fillable(['name', 'phone', 'email', 'category', 'notes'])]
class Guest extends Model
{
    /** @use HasFactory<GuestFactory> */
    use HasFactory, SoftDeletes;

    protected static function booted(): void
    {
        static::creating(function (Guest $guest) {
            $guest->setAttribute('code', self::newCode());
        });
    }

    /** Kode acak tanpa karakter yang mirip (0/O, 1/I) agar mudah diketik. */
    public static function newCode(): string
    {
        $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        $code = '';

        for ($i = 0; $i < 10; $i++) {
            $code .= $alphabet[random_int(0, strlen($alphabet) - 1)];
        }

        return $code;
    }

    protected function casts(): array
    {
        return [
            'companions' => 'integer',
            'checked_in_recorded_at' => 'datetime',
            'attended' => 'integer',
            'checked_in_at' => 'datetime',
            'is_walk_in' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<Event, $this>
     */
    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }
}

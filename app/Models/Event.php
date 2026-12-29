<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Database\Factories\EventFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @property int $id
 * @property int $organization_id
 * @property string $name
 * @property string $venue
 * @property CarbonImmutable $starts_at
 * @property CarbonImmutable|null $ends_at
 * @property string|null $description
 * @property string|null $timezone
 * @property bool|null $auto_close
 * @property CarbonImmutable|null $closed_at
 */
#[Fillable(['name', 'venue', 'starts_at', 'ends_at', 'description'])]
class Event extends Model
{
    /** @use HasFactory<EventFactory> */
    use HasFactory, SoftDeletes;

    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'auto_close' => 'boolean',
            'closed_at' => 'datetime',
        ];
    }

    /**
     * Waktu check-in ditutup (manual atau otomatis), null bila masih terbuka.
     * Dihitung saat diminta sehingga tidak perlu cron.
     */
    public function closedAt(): ?CarbonImmutable
    {
        if ($this->closed_at !== null) {
            return $this->closed_at;
        }

        if (! $this->auto_close || $this->ends_at === null) {
            return null;
        }

        // ends_at adalah jam setempat, jadi dibaca memakai zona waktu acara.
        $end = CarbonImmutable::parse($this->ends_at->format('Y-m-d H:i:s'), $this->timezone ?? 'Asia/Jakarta');

        return $end->isFuture() ? null : $this->ends_at;
    }

    /**
     * @return HasOne<Wedding, $this>
     */
    public function wedding(): HasOne
    {
        return $this->hasOne(Wedding::class);
    }

    /**
     * @return HasMany<Guest, $this>
     */
    public function guests(): HasMany
    {
        return $this->hasMany(Guest::class);
    }

    /**
     * @return BelongsTo<Organization, $this>
     */
    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }
}

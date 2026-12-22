<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $type
 * @property string $name
 * @property string $email
 * @property string|null $phone
 * @property string|null $company
 * @property string $message
 * @property CarbonImmutable|null $handled_at
 * @property CarbonImmutable|null $created_at
 */
#[Fillable(['type', 'name', 'email', 'phone', 'company', 'message'])]
class Inquiry extends Model
{
    protected function casts(): array
    {
        return ['handled_at' => 'datetime'];
    }
}

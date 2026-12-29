<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property int $wedding_id
 * @property string $path
 */
#[Fillable(['path'])]
class WeddingPhoto extends Model
{
    public const LIMIT = 8;
}

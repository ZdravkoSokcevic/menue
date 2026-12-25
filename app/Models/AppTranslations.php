<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AppTranslations extends Model
{
    public $fillable = [
        'key',
        'fallback',
        'translation',
        'company_id',
        'language_id',
        // 0 - admin, 1 - app, 2 - website
        'type',
    ];

    public function language(): BelongsTo
    {
        // TODO: Load only frequent countries
        return $this->belongsTo(Language::class, 'language_id');
    }
}

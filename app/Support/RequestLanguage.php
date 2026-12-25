<?php

namespace App\Support;

use App\Models\Language;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class RequestLanguage
{
    public static function resolve(Request $request, ?string $default = null): string
    {
        $available = self::available();
        $default = strtolower($default ?? config('app.locale', 'en'));

        // 1. query param: ?lang=de
        $fromQuery = strtolower((string) $request->query('lang', ''));
        if ($fromQuery !== '' && in_array($fromQuery, $available, true)) {
            return $fromQuery;
        }

        // 2. explicit header: X-Language: de
        $fromHeader = strtolower((string) $request->header('X-Language', ''));
        if ($fromHeader !== '' && in_array($fromHeader, $available, true)) {
            return $fromHeader;
        }

        // 3. browser header: Accept-Language: de-DE,de;q=0.9,en;q=0.8
        // getPreferredLanguage returns the FIRST entry when nothing matches,
        // so the default goes first in the list
        $ordered = array_values(array_unique([$default, ...$available]));
        return strtolower($request->getPreferredLanguage($ordered) ?? $default);
    }

    /** lowercase codes from the languages table, cached for an hour */
    public static function available(): array
    {
        return Cache::remember('language_codes', 3600, fn () =>
            Language::pluck('code')->map(fn ($c) => strtolower($c))->all()
        );
    }
}
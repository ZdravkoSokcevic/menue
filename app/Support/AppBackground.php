<?php

namespace App\Support;

class AppBackground
{
    private const DEFAULT = '#f4f5f8';

    public static function css(?array $bg): string
    {
        if (!$bg) return self::DEFAULT;

        $color = (isset($bg['color']) && preg_match('/^#[0-9a-fA-F]{3,8}$/', $bg['color']))
            ? $bg['color']
            : null;

        $src = $bg['src'] ?? '';
        $srcOk = $src !== '' && preg_match('#^(https?://|/)[^\s"\'()\\\\]+$#', $src);

        if (($bg['kind'] ?? '') === 'cover') {
            return $srcOk ? "url(\"{$src}\") center / cover no-repeat" : self::DEFAULT;
        }

        if (!$srcOk) return $color ?? self::DEFAULT;   // plain colour tile

        $size = max(0, min(1000, (int) ($bg['tileSize'] ?? 0)));
        $sizeCss = $size > 0 ? "{$size}px" : 'auto';

        // dd(($color ?? 'transparent') . " url(\"{$src}\") 0 0 / {$sizeCss} repeat");
        return ($color ?? 'transparent') . " url(\"{$src}\") 0 0 / {$sizeCss} repeat";
    }
}
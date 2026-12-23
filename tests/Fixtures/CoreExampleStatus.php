<?php

declare(strict_types=1);

namespace Tests\Fixtures;

use ArtisanToolbox\Core\Enum\ArrayableEnum;
use ArtisanToolbox\Core\Enum\HasArrayableEnum;

enum CoreExampleStatus: string implements ArrayableEnum
{
    use HasArrayableEnum;

    case Draft = 'draft';
    case Live = 'live';

    public function label(): string
    {
        return match ($this) {
            self::Draft => 'Draft',
            self::Live => 'Published',
        };
    }
}

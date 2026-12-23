<?php

declare(strict_types=1);

namespace Tests\Fixtures;

use ArtisanToolbox\Core\Enum\ArrayableEnum;
use ArtisanToolbox\Core\Enum\HasArrayableEnum;
use Illuminate\Contracts\Support\Arrayable;

enum CoreExamplePriority: int implements Arrayable, ArrayableEnum
{
    use HasArrayableEnum;

    case High = 2;
    case Low = 1;

    public function toArray(): array
    {
        return ['id' => $this->value, 'label' => $this->name];
    }
}

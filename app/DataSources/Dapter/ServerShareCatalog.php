<?php

namespace App\DataSources\Dapter;

use App\Demo\Dapter\Fields\FieldRecords;
use ArtisanToolbox\Dapter\Contracts\WithOptions;
use ArtisanToolbox\Dapter\Enums\MatchType;
use ArtisanToolbox\Dapter\Enums\SortType;
use ArtisanToolbox\Dapter\SharesDataSource;
use ArtisanToolbox\Dapter\StoreOptions;

final class ServerShareCatalog extends FieldRecords implements WithOptions
{
    use SharesDataSource;

    public function options(): StoreOptions
    {
        return StoreOptions::make()->publicAccess()->pageSize(2)->pageSizeOptions([1, 2])
            ->searchableField('name', [MatchType::StartsWith])
            ->orderableField('name', [SortType::Natural]);
    }
}

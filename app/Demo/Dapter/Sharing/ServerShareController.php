<?php

namespace App\Demo\Dapter\Sharing;

use App\DataSources\Dapter\ServerShareCatalog;
use App\Documentation\PageSlug;
use ArtisanToolbox\Dapter\Enums\MatchType;
use ArtisanToolbox\Dapter\Enums\SortDirection;
use ArtisanToolbox\Dapter\Enums\SortType;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;

final class ServerShareController
{
    public function __invoke(string $mode): JsonResponse|RedirectResponse
    {
        $parameters = ['slug' => PageSlug::DapterVueNavigation->value];
        $share = $mode === 'literal'
            ? ServerShareCatalog::share(route('docs.show', $parameters))->asUrl()
            : ServerShareCatalog::share('docs.show', $parameters);

        $share = $share->adapterId('shared')
            ->searchField('name', 'Pencil', MatchType::StartsWith)
            ->orderBy('name', SortDirection::Asc, SortType::Natural)
            ->perPage(1)
            ->page(2);

        return $mode === 'redirect'
            ? $share->toRedirect()
            : response()->json(['url' => $share->toString()]);
    }
}

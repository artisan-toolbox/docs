<?php

namespace App\Documentation\Pages;

use App\Documentation\Packages\CorePackage;
use App\Documentation\Page;
use App\Documentation\PageSlug;

final readonly class CoreNumberFormattingPage extends Page
{
    public const PageSlug SLUG = PageSlug::CoreNumberFormatting;

    public function __construct()
    {
        parent::__construct(
            slug: self::SLUG,
            component: 'docs/core/NumberFormatting',
            title: 'Spell and round numbers',
            description: 'Spell currency amounts and round decimal numbers to a multiple.',
            sourcePath: 'resources/js/pages/docs/core/NumberFormatting.vue',
            package: new CorePackage,
        );
    }
}

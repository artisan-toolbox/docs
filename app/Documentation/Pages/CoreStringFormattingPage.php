<?php

namespace App\Documentation\Pages;

use App\Documentation\Packages\CorePackage;
use App\Documentation\Page;
use App\Documentation\PageSlug;

final readonly class CoreStringFormattingPage extends Page
{
    public const PageSlug SLUG = PageSlug::CoreStringFormatting;

    public function __construct()
    {
        parent::__construct(
            slug: self::SLUG,
            component: 'docs/core/StringFormatting',
            title: 'Format strings',
            description: 'Apply character masks and format personal names through Laravel string helpers.',
            sourcePath: 'resources/js/pages/docs/core/StringFormatting.vue',
            package: new CorePackage,
        );
    }
}

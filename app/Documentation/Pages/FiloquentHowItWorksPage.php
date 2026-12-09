<?php

namespace App\Documentation\Pages;

use App\Documentation\Packages\FiloquentPackage;
use App\Documentation\Page;
use App\Documentation\PageSlug;

final readonly class FiloquentHowItWorksPage extends Page
{
    public const PageSlug SLUG = PageSlug::FiloquentHowItWorks;

    public function __construct()
    {
        parent::__construct(
            slug: self::SLUG,
            component: 'docs/filoquent/HowItWorks',
            title: 'How Filoquent works',
            description: 'Follow an upload through storage and Eloquent, then see how the UUID index connects orphan discovery and the owner record.',
            sourcePath: 'resources/js/pages/docs/filoquent/HowItWorks.vue',
            package: new FiloquentPackage,
        );
    }
}

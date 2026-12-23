<?php

namespace App\Documentation\Pages;

use App\Documentation\Packages\CorePackage;
use App\Documentation\Page;
use App\Documentation\PageSlug;

final readonly class CoreRegexPage extends Page
{
    public const PageSlug SLUG = PageSlug::CoreRegex;

    public function __construct()
    {
        parent::__construct(
            slug: self::SLUG,
            component: 'docs/core/Regex',
            title: 'Validate and filter text',
            description: 'Extract hashtags, validate common text formats, and keep selected characters.',
            sourcePath: 'resources/js/pages/docs/core/Regex.vue',
            package: new CorePackage,
        );
    }
}

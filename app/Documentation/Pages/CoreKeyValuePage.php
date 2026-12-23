<?php

namespace App\Documentation\Pages;

use App\Documentation\Packages\CorePackage;
use App\Documentation\Page;
use App\Documentation\PageSlug;

final readonly class CoreKeyValuePage extends Page
{
    public const PageSlug SLUG = PageSlug::CoreKeyValue;

    public function __construct()
    {
        parent::__construct(
            slug: self::SLUG,
            component: 'docs/core/KeyValue',
            title: 'Build key/value lists',
            description: 'Convert collection entries, object properties, and backed enum cases into key/value lists.',
            sourcePath: 'resources/js/pages/docs/core/KeyValue.vue',
            package: new CorePackage,
        );
    }
}

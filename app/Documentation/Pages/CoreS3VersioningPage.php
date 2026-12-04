<?php

namespace App\Documentation\Pages;

use App\Documentation\Packages\CorePackage;
use App\Documentation\Page;
use App\Documentation\PageSlug;

final readonly class CoreS3VersioningPage extends Page
{
    public const PageSlug SLUG = PageSlug::CoreS3Versioning;

    public function __construct()
    {
        parent::__construct(
            slug: self::SLUG,
            component: 'docs/core/S3Versioning',
            title: 'Manage S3 object versions',
            description: 'Enable bucket versioning, inspect object history, and manage retention on Laravel S3 disks.',
            sourcePath: 'resources/js/pages/docs/core/S3Versioning.vue',
            package: new CorePackage,
        );
    }
}

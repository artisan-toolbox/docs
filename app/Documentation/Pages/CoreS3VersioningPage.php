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
            title: 'Enable or suspend S3 bucket versioning',
            description: 'Enable or suspend bucket versioning from Artisan with a Laravel S3 disk.',
            sourcePath: 'resources/js/pages/docs/core/S3Versioning.vue',
            package: new CorePackage,
        );
    }

    /** @return array<string, string> */
    public function fragmentDestinations(): array
    {
        $upgrade = 'upgrade-from-core-1-6';

        return [
            'command-actions' => 'enable-versioning',
            'inspect-and-recover' => $upgrade,
            'configure-retention' => $upgrade,
            'prune-and-schedule' => $upgrade,
            'queue-large-trees' => $upgrade,
            'use-the-facade' => $upgrade,
        ];
    }
}

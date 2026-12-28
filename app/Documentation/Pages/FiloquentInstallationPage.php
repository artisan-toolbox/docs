<?php

namespace App\Documentation\Pages;

use App\Documentation\Packages\FiloquentPackage;
use App\Documentation\Page;
use App\Documentation\PageSlug;

final readonly class FiloquentInstallationPage extends Page
{
    public const PageSlug SLUG = PageSlug::FiloquentInstallation;

    public function __construct()
    {
        parent::__construct(
            slug: self::SLUG,
            component: 'docs/filoquent/Installation',
            title: 'Install Filoquent',
            description: 'Install Filoquent, save your first file, and upgrade from a beta release to version 1.',
            sourcePath: 'resources/js/pages/docs/filoquent/Installation.vue',
            package: new FiloquentPackage,
        );
    }

    /** @return array<string, string> */
    public function fragmentDestinations(): array
    {
        return ['redis-journal' => 'migration-baseline'];
    }
}

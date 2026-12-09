<?php

namespace App\Documentation\Pages;

use App\Documentation\Packages\FiloquentPackage;
use App\Documentation\Page;
use App\Documentation\PageSlug;

final readonly class FiloquentRenameOwnersPage extends Page
{
    public const PageSlug SLUG = PageSlug::FiloquentRenameOwners;

    public function __construct()
    {
        parent::__construct(
            slug: self::SLUG,
            component: 'docs/filoquent/RenameOwners',
            title: 'Rename file owners safely',
            description: 'Rename Filoquent model declarations and file columns while preserving stored paths.',
            sourcePath: 'resources/js/pages/docs/filoquent/RenameOwners.vue',
            package: new FiloquentPackage,
        );
    }

    /** @return array<string, string> */
    public function fragmentDestinations(): array
    {
        return ['removal' => 'table-migration'];
    }
}

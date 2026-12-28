<?php

namespace App\Documentation\Packages;

use App\Documentation\InstallationCommands;
use App\Documentation\Package;
use App\Documentation\PageSlug;

final readonly class FiloquentPackage extends Package
{
    public function __construct()
    {
        parent::__construct(
            id: 'filoquent',
            title: 'Filoquent',
            summary: 'Eloquent file attributes with upload variants, immutable paths, and storage maintenance.',
            version: null,
            overview: PageSlug::Filoquent,
            documentedVersion: InstallationCommands::composerVersion('artisan-toolbox/filoquent'),
            stability: 'Stable',
            requirements: [
                'PHP 8.5 minimum within PHP 8.x (tested on PHP 8.5 and 8.6)',
                'Laravel 13 components',
                'Composer',
            ],
        );
    }
}

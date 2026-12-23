<?php

namespace App\Documentation\Packages;

use App\Documentation\InstallationCommands;
use App\Documentation\Package;
use App\Documentation\PageSlug;

final readonly class CorePackage extends Package
{
    public function __construct()
    {
        parent::__construct(
            id: 'core',
            title: 'Core',
            summary: 'Use focused Laravel helpers for conditional arrays, enum and collection options, number and string formatting, and translated attributes.',
            version: '1.x',
            overview: PageSlug::Core,
            documentedVersion: InstallationCommands::composerVersion('artisan-toolbox/core'),
            stability: 'Stable',
            requirements: [
                'PHP 8.5 minimum within PHP 8.x (tested on PHP 8.5 and 8.6)',
                'Laravel 13 components',
                'Inertia Laravel 3.x',
            ],
        );
    }
}

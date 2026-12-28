<?php

use App\Documentation\Documentation;
use App\Documentation\InstallationCommands;
use App\Documentation\PageSlug;
use Composer\InstalledVersions;
use Illuminate\Support\Facades\Artisan;
use Inertia\Testing\AssertableInertia as Assert;

test('registers stable Filoquent with installation before reference and development', function () {
    $this->withoutVite();
    $package = 'artisan-toolbox/filoquent';
    $version = InstallationCommands::composerVersion($package);
    $path = InstalledVersions::getInstallPath($package);
    $source = $path !== null && is_link($path) ? 'local-path' : 'composer';

    $this->get('/docs/filoquent')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('docs/filoquent/Index')
        ->where('page.package.id', 'filoquent')
        ->where('page.package.stability', 'Stable')
        ->where('page.package.documentedVersion', $version)
        ->where('page.package.installedVersion', $version)
        ->where('page.package.installationSource', $source)
        ->where('page.package.installationCommands.composer.code', 'composer require artisan-toolbox/filoquent:'.$version)
        ->missing('page.package.installationCommands.setup')
        ->where('page.package.artwork.icon', '/images/packages/filoquent/filoquent-icon.svg')
    );

    $node = collect(resolve(Documentation::class)->navigation(PageSlug::Index))->firstWhere('slug', 'filoquent');
    expect(array_column($node->children, 'slug'))->toBe([
        'filoquent/installation', 'filoquent/how-it-works', 'filoquent/files', 'filoquent/storage', 'filoquent/configuration', 'filoquent/development',
    ]);

    $groups = collect($node->children)->keyBy('slug');
    expect(array_column($groups['filoquent/files']->children, 'slug'))->toBe(['filoquent/middleware', 'filoquent/assets'])
        ->and(array_column($groups['filoquent/storage']->children, 'slug'))->toBe(['filoquent/health', 'filoquent/garbage-collection', 'filoquent/rename-owners']);

    foreach (['installation', 'how-it-works', 'files', 'middleware', 'assets', 'configuration', 'health', 'garbage-collection', 'storage', 'rename-owners', 'development'] as $slug) {
        $this->get('/docs/filoquent/'.$slug)->assertOk();
    }

    $this->get('/docs/filoquent/missing')->assertNotFound();
    $this->get('/packages/filoquent/installation')->assertRedirect('/docs/filoquent/installation');
});

test('registers the health audit as a discoverable guide before cleanup', function () {
    $this->withoutVite()->get('/docs/filoquent/health')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('docs/filoquent/Health')
        ->where('page.title', 'Check stored file health')
        ->where('page.package.id', 'filoquent')
        ->where('page.package.stability', 'Stable')
    );

    expect(PageSlug::FiloquentHealth->parent())->toBe(PageSlug::FiloquentStorage);
});

test('installs stable Filoquent with the published passive maintenance commands', function () {
    expect(version_compare(InstalledVersions::getPrettyVersion('artisan-toolbox/filoquent'), '1.0.0', '>='))->toBeTrue()
        ->and(version_compare(InstalledVersions::getPrettyVersion('artisan-toolbox/filoquent'), '2.0.0', '<'))->toBeTrue()
        ->and(route('filoquent.temporary-url', ['report' => 'quarantine', 'id' => str_repeat('a', 64)], false))
        ->toBe('/filoquent/quarantine/'.str_repeat('a', 64).'/temporary-url')
        ->and(Artisan::call('help', ['command_name' => 'filoquent:status']))->toBe(0)
        ->and(Artisan::output())->toContain('filoquent:status', '--routes', '--connection')
        ->and(Artisan::call('help', ['command_name' => 'filoquent:verify-quarantine']))->toBe(0)
        ->and(Artisan::output())->toContain('filoquent:verify-quarantine');
});

test('renders Filoquent metadata through the shared server head', function () {
    $response = $this->withoutVite()->get('/docs/filoquent/installation')->assertOk();
    $document = new DOMDocument;
    @$document->loadHTML($response->getContent());
    $xpath = new DOMXPath($document);

    expect($xpath->evaluate('string(//head/title)'))->toContain('Install Filoquent')
        ->and($xpath->evaluate('string(//head/link[@rel="canonical"]/@href)'))->toEndWith('/docs/filoquent/installation')
        ->and($xpath->evaluate('string(//head/meta[@name="description"]/@content)'))->toContain('save your first file');
});

test('registers owner rename guidance under the shared package ancestry', function () {
    $this->withoutVite()->get('/docs/filoquent/rename-owners')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('docs/filoquent/RenameOwners')
        ->where('page.title', 'Rename file owners safely')
        ->where('page.package.id', 'filoquent')
        ->where('page.package.stability', 'Stable')
        ->where('page.fragmentDestinations.removal', fn (string $url): bool => str_ends_with($url, '/docs/filoquent/rename-owners#table-migration'))
    );

    expect(PageSlug::FiloquentRenameOwners->parent())->toBe(PageSlug::FiloquentStorage);
});

test('keeps historical maintenance fragments reachable after rewriting their guides', function () {
    $this->withoutVite()->get('/docs/filoquent/installation')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('page.fragmentDestinations.redis-journal', fn (string $url): bool => str_ends_with($url, '/docs/filoquent/installation#migration-baseline'))
    );
    $this->get('/docs/filoquent/storage')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('page.fragmentDestinations.s3-versioning', fn (string $url): bool => str_ends_with($url, '/docs/filoquent/storage#scale'))
    );
});

test('registers upload middleware as a task guide under the shared package ancestry', function () {
    $version = InstallationCommands::composerVersion('artisan-toolbox/filoquent');
    $this->withoutVite()->get('/docs/filoquent/middleware')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('docs/filoquent/Middleware')
        ->where('page.title', 'Create upload middleware')
        ->where('page.package.id', 'filoquent')
        ->where('page.package.documentedVersion', $version)
    );

    expect(PageSlug::FiloquentMiddleware->parent())->toBe(PageSlug::FiloquentFiles);
});

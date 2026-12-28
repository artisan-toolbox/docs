import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vite-plus/test';
import Index from '@/pages/docs/filoquent/Index.vue';
import HowItWorks from '@/pages/docs/filoquent/HowItWorks.vue';
import Installation from '@/pages/docs/filoquent/Installation.vue';
import Configuration from '@/pages/docs/filoquent/Configuration.vue';
import Development from '@/pages/docs/filoquent/Development.vue';
import Files from '@/pages/docs/filoquent/Files.vue';
import Assets from '@/pages/docs/filoquent/Assets.vue';
import Middleware from '@/pages/docs/filoquent/Middleware.vue';
import Storage from '@/pages/docs/filoquent/Storage.vue';
import GarbageCollection from '@/pages/docs/filoquent/GarbageCollection.vue';
import Health from '@/pages/docs/filoquent/Health.vue';
import RenameOwners from '@/pages/docs/filoquent/RenameOwners.vue';
import { installationCommands } from '../installationFixture';

const guides = [
    'filoquent',
    'filoquent/installation',
    'filoquent/how-it-works',
    'filoquent/files',
    'filoquent/middleware',
    'filoquent/assets',
    'filoquent/configuration',
    'filoquent/health',
    'filoquent/garbage-collection',
    'filoquent/storage',
    'filoquent/rename-owners',
    'filoquent/development',
];

function render(component, path, overrides = {}) {
    const slug = path ? `filoquent/${path}` : 'filoquent';
    return mount(component, {
        props: {
            navigation: guides.map((slug) => ({ slug, href: `/docs/${slug}`, children: [] })),
            page: {
                slug,
                title: path === 'configuration' ? 'Filoquent configuration' : 'Filoquent',
                description: 'Use Filoquent file attributes.',
                requirements: ['PHP 8.5', 'Laravel 13', 'Composer'],
                package: {
                    id: 'filoquent',
                    title: 'Filoquent',
                    stability: 'Stable',
                    documentedVersion: null,
                    installedVersion: '1.0.0',
                    installationSource: 'composer',
                    installationStatus: 'installed',
                    installationCommands: installationCommands('filoquent'),
                    releasesUrl: 'https://packagist.org/packages/artisan-toolbox/filoquent',
                    artwork: {
                        light: '/images/packages/filoquent/filoquent-light.svg',
                        dark: '/images/packages/filoquent/filoquent-dark.svg',
                    },
                    ...overrides,
                },
            },
        },
    });
}

const section = (wrapper, id) => wrapper.get(`section[aria-labelledby="${id}"]`).text();

describe('Filoquent documentation', () => {
    it('connects the first upload to the owner lookup and both maintenance directions', () => {
        for (const [component, path] of [
            [Index, ''],
            [Installation, 'installation'],
        ]) {
            expect(
                render(component, path).get('a[href="/docs/filoquent/how-it-works"]').isVisible(),
            ).toBe(true);
        }

        const guide = render(HowItWorks, 'how-it-works');
        expect(
            guide
                .findAll('ol:first-of-type li strong')
                .slice(0, 3)
                .map((step) => step.text()),
        ).toEqual(['1. Assign the source', '2. Write the files', '3. Save the references']);
        expect(section(guide, 'ownership-lookup')).toContain("filoquent('attachment')");
        expect(section(guide, 'ownership-lookup')).toContain('250 UUIDs on the database writer');
        expect(guide.get('figure img').attributes('alt')).toContain('matching variant path');
        expect(section(guide, 'maintenance')).toContain('filoquent_assetless');
        expect(section(guide, 'maintenance')).toContain('filoquent_quarantine');
        expect(section(guide, 'quarantine')).toContain('30 full elapsed days');
    });

    it('documents typed variants, explicit regeneration, and the optional writing read', () => {
        const guide = render(Assets, 'assets');
        expect(section(guide, 'types')).toContain("Assets<'original'|'preview'");
        expect(section(guide, 'types')).toContain('@property-read');
        expect(section(guide, 'backfill')).toContain("regenerateMissing(['preview'])");
        expect(section(guide, 'fallback')).toContain("#[RegenerateMissing(source: 'original')]");
        expect(section(guide, 'fallback')).toContain('can write to storage');
    });

    it('shows the installed version in the shared identity and compact guide header', () => {
        const overview = render(Index, '');
        expect(overview.findAll('h1 img')).toHaveLength(2);
        expect(overview.text()).toContain('1.0.0');
        expect(overview.text()).toContain('Stable');

        const guide = render(Configuration, 'configuration', { installedVersion: '1.4.0' });
        expect(guide.get('h1').text()).toBe('Filoquent configuration');
        expect(guide.findAll('h1 img')).toHaveLength(0);
        expect(guide.text()).toContain('1.4.0');
    });

    it('documents native attributes, casts, and their precedence', () => {
        const guide = render(Configuration, 'configuration');
        expect(section(guide, 'native-attributes')).toContain("#[File('cover', name: 'cover')]");
        expect(section(guide, 'native-attributes')).toContain('takes precedence');
        expect(section(guide, 'naming')).toContain('FileNaming::Original');
    });

    it('distinguishes field write options from signed URL response overrides', () => {
        const guide = render(Configuration, 'configuration');
        const options = section(guide, 'field-storage');
        expect(options).not.toContain('Development preview');
        expect(options).toContain(
            "AsFile::using(disk: 'local', visibility: FileVisibility::Private)",
        );
        expect(options).toContain("cacheControl: 'private, max-age=300'");
        expect(options).toContain("contentDisposition: 'attachment'");
        expect(options).toContain('S3 object metadata');
        expect(guide.find('a[href="/docs/filoquent/files#temporary-urls"]').exists()).toBe(true);
        const files = render(Files, 'files');
        expect(files.find('a[href="/docs/filoquent/configuration#field-storage"]').exists()).toBe(
            true,
        );
        const urls = section(files, 'temporary-urls');
        expect(urls).toContain('temporaryUrl(now()->addMinutes(5)');
        expect(urls).toContain("'ResponseCacheControl' => 'private, no-store'");
        expect(urls).toContain(
            "'ResponseContentDisposition' => 'attachment; filename=\"report.pdf\"'",
        );
    });

    it('shows contributor checks and the README regeneration command', () => {
        const guide = render(Development, 'development');
        expect(section(guide, 'checks')).toContain('composer test');
        expect(section(guide, 'identity')).toContain('readme:update');
        expect(section(guide, 'skills')).toContain('filoquent-development/SKILL.md');
    });

    it('documents native database checks and disposable database isolation', () => {
        const guide = render(Development, 'development');
        expect(section(guide, 'database-checks')).toContain('FILOQUENT_TEST_PGSQL_DATABASE');
        expect(section(guide, 'database-checks')).toContain('FILOQUENT_TEST_MYSQL_*');
        expect(section(guide, 'database-checks')).toContain('--parallel --processes=2');
    });

    it('generates and registers a named middleware before showing the result', () => {
        const guide = render(Middleware, 'middleware');
        expect(section(guide, 'generate')).toContain('filoquent:make-middleware NamedDocument');
        expect(section(guide, 'generate')).toContain('app/Files/NamedDocument.php');
        expect(section(guide, 'rename')).toContain("$file->asset(name: 'document')");
        expect(section(guide, 'register')).toContain(
            'AsFile::using(middleware: NamedDocument::class)',
        );
        expect(section(guide, 'verify')).toContain('document.txt');
    });

    it('shows an actual JPEG transformation and keeps generated files open until save', () => {
        const guide = render(Middleware, 'middleware');
        expect(section(guide, 'prerequisites')).toContain('GD extension with JPEG support');
        expect(section(guide, 'variants')).toContain('imagescale(');
        expect(section(guide, 'variants')).toContain('imagejpeg(');
        expect(section(guide, 'variants')).toContain('PendingAsset::fromPath(');
        expect(section(guide, 'variants')).toContain('dump(imagesx($image), imagesy($image))');
        expect(section(guide, 'generated-files')).toContain('after handle() returns');
    });

    it('links file assignment to the middleware guide and the guide to a backfill', () => {
        expect(render(Files, 'files').find('a[href="/docs/filoquent/middleware"]').exists()).toBe(
            true,
        );
        expect(
            render(Middleware, 'middleware')
                .find('a[href="/docs/filoquent/assets#backfill"]')
                .exists(),
        ).toBe(true);
    });

    it('defines the quickstart input and verifies the saved file', () => {
        const guide = render(Installation, 'installation');
        expect(section(guide, 'first-file')).toContain('file_put_contents($source');
        expect(section(guide, 'first-file')).toContain('$document->attachment = $source');
        expect(section(guide, 'first-file')).toContain('Hello Filoquent');
        expect(section(guide, 'first-file')).toContain("setAttribute('attachment', $source)");
    });

    it('renders the version-specific installation recipe from the package metadata', () => {
        const command = 'composer require artisan-toolbox/filoquent:1.0.0';
        const guide = render(Installation, 'installation', {
            documentedVersion: '1.0.0',
            installationCommands: { composer: { code: command } },
        });
        expect(guide.text()).toContain(command);
        expect(guide.text()).not.toContain('repositories.filoquent');
        expect(section(guide, 'ownership-gates')).toContain('1.0.0-beta.10');
        expect(section(guide, 'ownership-gates')).toContain('$activeConnection');
        expect(section(guide, 'ownership-gates')).toContain('filoquent:resolve-pending');
    });

    it('explains writer-first lookup, old JSON preparation, and paginated S3 discovery', () => {
        const guide = render(Storage, 'storage');
        expect(section(guide, 'transactions')).toContain('before the owner JSON');
        expect(section(guide, 'journal')).toContain('filoquent:prepare-index SCOPE');
        expect(section(guide, 'scale')).toContain('MySQL indexes an invisible virtual column');
        expect(section(guide, 'scale')).toContain(
            'PostgreSQL and SQLite index the JSON expression',
        );
        expect(section(guide, 'scale')).toContain('pagination over local directory traversal');
        expect(guide.find('#s3-versioning').exists()).toBe(false);
    });

    it('keeps discovery, daily verification, and final removal distinct', () => {
        const guide = render(GarbageCollection, 'garbage-collection');
        expect(section(guide, 'prerequisites')).toContain("$table->filoquent('attachment')");
        expect(section(guide, 'prerequisites')).toContain(
            "$table->indexFiloquentColumn('attachment')",
        );
        expect(section(guide, 'prerequisites')).toContain(
            "$table->dropFiloquentColumn('attachment')",
        );
        expect(section(guide, 'run')).toContain('without deleting bytes');
        expect(section(guide, 'pending')).toContain('30 consecutive verified dates');
        expect(section(guide, 'pending')).toContain('A missed date restarts the streak');
        expect(section(guide, 'pending')).toContain('soft-deleted models');
        expect(section(guide, 'limits')).toContain('16 prefixes per model-column hash');
    });

    it('explains dashboard search, acknowledgement, and independent page controls', () => {
        const guide = render(Health, 'health');
        expect(guide.text()).not.toContain('development preview');
        expect(section(guide, 'management-preview')).toContain('viewFiloquent');
        const results = section(guide, 'find-files');
        expect(results).toContain('complete filename');
        expect(results).toContain('disk filter');
        expect(results).toContain('25 rows');
        expect(results).toContain('Items per page');
        expect(results).toContain('total across all pages');
        expect(results).toContain('model and column');
        expect(results).toContain('Temporary link (5 min)');
        expect(results).toContain('Check for restored file');
        expect(results).toContain('Acknowledged');
        expect(results).toContain('full storage path');
    });

    it('documents cursor resumption and applied email summaries for the health audit', () => {
        const guide = render(Health, 'health');
        expect(section(guide, 'coverage')).toContain('--through');
        expect(section(guide, 'logs')).toContain('filoquent:health --apply --notify');
    });

    it('keeps the physical owner route and verifies existing files after a rename', () => {
        const guide = render(RenameOwners, 'rename-owners');
        expect(section(guide, 'model-class')).toContain("protected $table = 'documents'");
        expect(section(guide, 'file-column')).toContain(
            "renameFiloquentColumn('attachment', 'file')",
        );
        expect(section(guide, 'detect')).toContain('Current prefix');
        expect(section(guide, 'detect')).toContain('--disk');
        expect(section(guide, 'select-resolution')).toContain('filoquent.maintenance.aliases');
        expect(section(guide, 'rename-resolution')).toContain('--owner-key=42');
    });
});

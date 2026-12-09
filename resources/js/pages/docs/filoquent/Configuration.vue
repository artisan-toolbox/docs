<script setup>
import PackageGuideHeader from '@/components/docs/PackageGuideHeader.vue';
import ProseSection from '@/components/docs/ProseSection.vue';
import DocsLink from '@/components/docs/DocsLink.vue';
import CodeExample from '@/components/docs/CodeExample.vue';
import DocsTable from '@/components/docs/DocsTable.vue';
import { findNavigationItem } from '@/lib/docsNavigation';

defineProps({
    page: { type: Object, required: true },
    navigation: { type: Array, required: true },
});

const environment = [
    ['FILOQUENT_FILESYSTEM', "Laravel's default disk", 'Disk name from config/filesystems.php.'],
    ['FILOQUENT_BASE_PATH', 'assets', 'Relative base path for new uploads.'],
    [
        'FILOQUENT_SIGNING_KEY',
        "Laravel's application key",
        'Stable key for verifying ownership evidence.',
    ],
    [
        'FILOQUENT_MAINTENANCE_REVISION',
        'null',
        'Change the route revision to invalidate old checkpoints and quarantine streaks.',
    ],
];
const maintenance = [
    [
        'model_paths, models',
        '[]',
        'Discover extra namespace-to-directory mappings or listed model classes.',
    ],
    [
        'aliases',
        '[]',
        'Map historical disk, base path, model, and column to a current owner declaration.',
    ],
    [
        'revision, signing_key',
        'Environment values',
        'Override the environment options through Laravel config.',
    ],
    ['recipients', '[]', 'Email addresses for applied runs with --notify.'],
    ['queue', 'filoquent', 'Queue for background inventory jobs.'],
    [
        'allow_unversioned_s3_deletion',
        'false',
        'Enable conditional deletion for eligible S3 objects on compatible clients.',
    ],
];
const discover = `'model_paths' => [
    'App\\\\Domain\\\\Media' => app_path('Domain/Media'),
],
'models' => [\\App\\Domain\\Archive\\Export::class],`;
const naming = `use ArtisanToolbox\\Filoquent\\Casts\\AsFile;
use ArtisanToolbox\\Filoquent\\Enums\\FileNaming;

// In casts(), for two JSON columns.
return [
    'attachment' => AsFile::using(naming: FileNaming::Original),
    'cover' => AsFile::using(name: 'cover'),
];`;
const attribute = `use ArtisanToolbox\\Filoquent\\Attributes\\File;
use ArtisanToolbox\\Filoquent\\Concerns\\HasFiloquent;
use ArtisanToolbox\\Filoquent\\Enums\\FileNaming;
use Illuminate\\Database\\Eloquent\\Model;

#[File('attachment', naming: FileNaming::Original)]
#[File('cover', name: 'cover')]
class Document extends Model
{
    use HasFiloquent;
}`;
</script>

<template>
    <article class="flex min-w-0 flex-col gap-10">
        <PackageGuideHeader :page="page" />
        <div data-document-content class="flex min-w-0 flex-col gap-10">
            <ProseSection id="configuration" title="Publish the configuration">
                <p>
                    Filoquent uses Laravel defaults for the first upload. Publish its configuration
                    from the application root when you need to customize it.
                </p>
                <CodeExample
                    label="Publish Filoquent config"
                    code="php artisan vendor:publish --tag=filoquent-config" />
            </ProseSection>
            <ProseSection id="environment" title="Environment variables">
                <DocsTable
                    caption="Filoquent environment defaults"
                    :columns="['Variable', 'Default', 'Purpose']"
                    :rows="environment" />
            </ProseSection>
            <ProseSection id="redis-journal" title="Maintenance settings">
                <p>
                    Set these options under <code>maintenance</code> in
                    <code>config/filoquent.php</code>.
                </p>
                <DocsTable
                    caption="Filoquent maintenance defaults"
                    :columns="['Key', 'Default', 'Purpose']"
                    :rows="maintenance" />
                <CodeExample
                    label="Register models outside the standard discovery directory"
                    language="php"
                    :code="discover" />
            </ProseSection>
            <ProseSection id="naming" title="Cast options">
                <p>
                    The standard cast generates UUID filenames.
                    <code>FileNaming::Original</code> keeps a normalized source name.
                    <code>name</code> sets a fixed filename stem. <code>middleware</code> delegates
                    names and variants to the handler. Filenames stay inside a new upload directory.
                </p>
                <CodeExample
                    label="Keep the source name or name the default asset"
                    language="php"
                    :code="naming" />
            </ProseSection>
            <ProseSection id="native-attributes" title="Native PHP attributes">
                <p>
                    Use <code>#[File]</code> at class level with <code>HasFiloquent</code>. Repeat
                    it for separate columns. An explicit cast for the same key takes precedence.
                    Inherited declarations apply unless overridden by a child declaration or an
                    explicit cast.
                </p>
                <CodeExample
                    label="Declare two file fields with native attributes"
                    language="php"
                    :code="attribute" />
            </ProseSection>
            <ProseSection id="subpaths" title="Upload paths">
                <p>
                    New uploads live under
                    <code>assets/&lt;model-column-hash&gt;/&lt;UUIDv4&gt;/</code>. Changing the base
                    path or disk affects new writes. Existing files use the disk and path recorded
                    in their JSON. Preserve an alias for old roots that maintenance must still scan.
                </p>
            </ProseSection>
            <ProseSection id="next-steps" title="Related guides">
                <p>
                    <DocsLink :href="findNavigationItem(navigation, 'filoquent/rename-owners').href"
                        >Keep old paths discoverable after a rename</DocsLink
                    >
                </p>
            </ProseSection>
        </div>
    </article>
</template>

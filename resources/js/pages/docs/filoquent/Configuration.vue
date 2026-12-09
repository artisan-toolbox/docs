<script setup>
import PackageGuideHeader from '@/components/docs/PackageGuideHeader.vue';
import ProseSection from '@/components/docs/ProseSection.vue';
import DocsLink from '@/components/docs/DocsLink.vue';
import CodeExample from '@/components/docs/CodeExample.vue';
import DocsCallout from '@/components/docs/DocsCallout.vue';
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
const storage = [
    [
        'disk',
        'filoquent.filesystem, then filesystems.default',
        'A disk named in config/filesystems.php.',
    ],
    ['visibility', 'Disk default', 'FileVisibility::Public or FileVisibility::Private.'],
    ['cacheControl', 'Disk default', 'S3 Cache-Control header value.'],
    ['contentDisposition', 'Disk default', 'S3 Content-Disposition header value.'],
];
const privateCast = `protected function casts(): array
{
    return [
        'attachment' => AsFile::using(disk: 'local', visibility: FileVisibility::Private),
    ];
}`;
const s3Attribute = `use ArtisanToolbox\\Filoquent\\Attributes\\File;
use ArtisanToolbox\\Filoquent\\Concerns\\HasFiloquent;
use Illuminate\\Database\\Eloquent\\Model;

#[File(
    'attachment',
    disk: 's3',
    cacheControl: 'private, max-age=300',
    contentDisposition: 'attachment',
)]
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
            <ProseSection id="field-storage" title="Storage options for each file field">
                <DocsCallout variant="note">
                    <template #title>Development preview</template>
                    <p>These options require a Filoquent development build that includes them.</p>
                </DocsCallout>
                <p>
                    Both <code>AsFile::using()</code> and <code>#[File]</code> accept the same named
                    options. All files produced by the upload middleware use the field's options on
                    the initial write.
                </p>
                <DocsTable
                    caption="Options for file writes"
                    :columns="['Option', 'Default when omitted', 'Value']"
                    :rows="storage" />
                <p>
                    For a private local upload, keep the <code>local</code> disk root outside
                    web-served directories and storage links. Laravel's disk adapter and server
                    configuration determine access. On the <code>Document</code> model from the
                    <DocsLink
                        :href="
                            findNavigationItem(navigation, 'filoquent/installation').href +
                            '#first-file'
                        "
                        >first upload example</DocsLink
                    >, import <code>ArtisanToolbox\Filoquent\Enums\FileVisibility</code> and replace
                    <code>casts()</code> with this method.
                </p>
                <CodeExample
                    label="Save new attachments to the local disk"
                    language="php"
                    :code="privateCast" />
                <p>
                    Save a new attachment and reload the model. The default asset's
                    <code>filesystem</code> is <code>local</code>, and
                    <code>Storage::disk('local')-&gt;getVisibility($asset-&gt;path)</code> returns
                    <code>private</code> with Laravel's default local permissions on macOS and
                    Linux.
                </p>
                <p>
                    To set HTTP headers, install <code>league/flysystem-aws-s3-v3</code> and
                    configure a writable native Laravel S3 disk named <code>s3</code>. On other
                    adapters, either header option causes the upload to fail before Filoquent writes
                    a file. Use nonblank UTF-8 header values without control characters. Replace the
                    <code>Document</code> model with this class in its existing namespace.
                </p>
                <CodeExample
                    label="Set headers for a new S3 attachment"
                    language="php"
                    :code="s3Attribute" />
                <p>
                    Upload another file. Filoquent saves <code>cacheControl</code> and
                    <code>contentDisposition</code> as S3 object metadata. S3 uses those saved
                    values as the default <code>Cache-Control</code> and
                    <code>Content-Disposition</code> response headers when it serves the object. To
                    change a header for one download, set
                    <DocsLink
                        :href="
                            findNavigationItem(navigation, 'filoquent/files').href +
                            '#temporary-urls'
                        "
                        >response options on a temporary URL</DocsLink
                    >.
                </p>
                <p>
                    On a native S3 disk, explicit field visibility overrides the disk's
                    <code>options.ACL</code>. The bucket's policy and ACL settings still govern
                    which writes it accepts and who can read the object.
                </p>
            </ProseSection>
            <ProseSection id="subpaths" title="Upload paths">
                <p>
                    New uploads live under
                    <code>assets/&lt;model-column-hash&gt;/&lt;UUIDv4&gt;/</code>. Changing the base
                    path or disk affects new writes. Existing files use the disk and path recorded
                    in their JSON. Keep a
                    <DocsLink
                        :href="
                            findNavigationItem(navigation, 'filoquent/storage').href +
                            '#move-subpath'
                        "
                        >maintenance alias for each previous route you still scan</DocsLink
                    >.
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

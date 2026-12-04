<script setup>
import CodeExample from '@/components/docs/CodeExample.vue';
import DocsCallout from '@/components/docs/DocsCallout.vue';
import DocsLink from '@/components/docs/DocsLink.vue';
import DocsTable from '@/components/docs/DocsTable.vue';
import PackageGuideHeader from '@/components/docs/PackageGuideHeader.vue';
import ProseSection from '@/components/docs/ProseSection.vue';
import { findNavigationItem } from '@/lib/docsNavigation';

defineProps({
    page: { type: Object, required: true },
    navigation: { type: Array, required: true },
});

const inspect = 'php artisan core:s3-versioning status --disk=s3';

const enable = `php artisan core:s3-versioning enable --disk=s3
php artisan core:s3-versioning status --disk=s3`;

const query = `php artisan core:s3-versioning list --disk=s3 --prefix=reports/
php artisan core:s3-versioning summary --disk=s3 --prefix=reports/`;

const recover = `aws s3api get-object --bucket example-bucket --key reports/annual.pdf \\
  --version-id VERSION_ID recovered-annual.pdf`;

const configuration = `'s3_versioning' => [
    'disk' => 's3',
    'edited_days' => 15,
    'deleted_days' => 30,
],`;

const prune = `php artisan core:s3-versioning prune --disk=s3 --prefix=reports/
php artisan core:s3-versioning prune --disk=s3 --prefix=reports/ --apply`;

const schedule = `use Illuminate\\Support\\Facades\\Schedule;

Schedule::command('core:s3-versioning prune --disk=s3 --prefix=reports/ --apply')
    ->daily()
    ->withoutOverlapping();`;

const treePreview = `php artisan core:s3-versioning prune --disk=s3 --prefix=assets/ --depth=1`;

const treeQueue = `php artisan core:s3-versioning prune --disk=s3 --prefix=assets/ --depth=1 \\
  --queued --connection=redis --queue=s3-pruning --apply
php artisan queue:work redis --queue=s3-pruning`;

const scheduleTree = `use ArtisanToolbox\\Core\\Jobs\\PruneS3Versions;
use Illuminate\\Support\\Facades\\Schedule;

Schedule::job(
    new PruneS3Versions(disk: 's3', prefix: 'assets/', depth: 1, apply: true),
    queue: 's3-pruning',
    connection: 'redis',
)->name('s3-retention:s3:assets')->daily()->onOneServer();`;

const facade = `use ArtisanToolbox\\Core\\Facades\\S3Versioning;

$bucket = S3Versioning::disk('s3');

dump($bucket->status()->value);

foreach ($bucket->versions('reports/')->take(10) as $version) {
    dump($version->key, $version->versionId, $version->isLatest);
}

dump($bucket->summary('reports/'));
dump($bucket->prune('reports/'));`;

const actions = [
    ['status', 'Show whether versioning is Enabled, Suspended, or Unversioned.'],
    ['enable', 'Turn on versioning or resume it after suspension.'],
    ['suspend', 'Stop creating uniquely identified versions while retaining existing history.'],
    ['list', 'Print object versions and delete markers, including their IDs and current status.'],
    ['summary', 'Count object versions and delete markers and total the object version sizes.'],
    ['prune', 'Count versions eligible for deletion. Add --apply to permanently remove them.'],
];
</script>

<template>
    <article class="flex min-w-0 flex-col gap-10">
        <PackageGuideHeader :page="page" />

        <div data-document-content class="flex min-w-0 flex-col gap-10">
            <ProseSection>
                <p>
                    Keep a recovery window for files that your application overwrites or deletes.
                    Start in the root of a Laravel application with Core <code>1.6.0</code> or
                    later. Follow the
                    <DocsLink :href="findNavigationItem(navigation, 'core/installation').href"
                        >Core installation guide</DocsLink
                    >
                    for the package prerequisites.
                </p>
            </ProseSection>

            <ProseSection id="connect-a-bucket" title="Connect a bucket">
                <p>
                    Follow
                    <DocsLink
                        href="https://laravel.com/php/docs/13.x/filesystem#s3-driver-configuration"
                        >Laravel's S3 driver setup</DocsLink
                    >. Use <code>league/flysystem-aws-s3-v3</code> version <code>^3.25.1</code>.
                    Configure the disk with the <code>s3</code> driver, a bucket name, and
                    credentials. For Spaces, set the endpoint to the regional API endpoint, such as
                    <code>https://nyc3.digitaloceanspaces.com</code>. Use a test bucket when
                    following these steps for the first time.
                </p>
                <CodeExample
                    label="Check bucket versioning status"
                    language="bash"
                    :code="inspect" />
                <p>
                    A bucket that has never had versioning enabled reports <code>Unversioned</code>.
                    The disk name is <code>s3</code> by default. Use <code>--disk</code> to target
                    another S3 disk. Versioning applies to the entire bucket. Use a direct S3 disk
                    with an empty root and prefix. If your application uses a scoped disk, define a
                    separate disk for maintenance and pass the full bucket key prefix to queries and
                    pruning.
                </p>
                <p>
                    On AWS, grant <code>s3:GetBucketVersioning</code> for status,
                    <code>s3:PutBucketVersioning</code> for changes, and
                    <code>s3:ListBucketVersions</code> for history. Grant
                    <code>s3:DeleteObject</code> and <code>s3:DeleteObjectVersion</code> to the
                    cleanup identity and <code>s3:GetObjectVersion</code> to the recovery identity.
                    On Spaces, use Read (Objects) for inspection, Read/Write/Delete (Objects) for
                    cleanup, and All (Buckets and Objects) to set versioning.
                </p>
            </ProseSection>

            <ProseSection id="enable-versioning" title="Enable versioning">
                <CodeExample label="Enable and check versioning" language="bash" :code="enable" />
                <p>
                    The status should report <code>Enabled</code>. AWS recommends waiting 15 minutes
                    before writing or deleting objects after first enabling versioning. Existing
                    objects may have a version ID of <code>null</code>.
                </p>
                <p>
                    To suspend it, run
                    <code>php artisan core:s3-versioning suspend --disk=s3</code>. Existing version
                    history stays in the bucket. While suspended, writes can replace the null
                    version and deletes can remove it. Run <code>enable</code>
                    again to resume versioning.
                </p>
            </ProseSection>

            <ProseSection id="inspect-and-recover" title="Inspect and recover an object">
                <p>
                    Write two versions of <code>reports/annual.pdf</code> to your test bucket. Use
                    <code>--prefix</code> to limit queries to full bucket key prefixes.
                </p>
                <CodeExample
                    label="List versions and summarize storage"
                    language="bash"
                    :code="query" />
                <p>
                    The listing includes both version IDs and marks the newer one as current. An
                    ordinary delete in a versioning-enabled bucket makes a delete marker current
                    while preserving the underlying object versions. The summary counts object
                    versions and markers and reports the total size of current and historical
                    versions. These operations page through the matching history.
                </p>
                <p>
                    To download a previous copy, replace <code>example-bucket</code> with your
                    bucket name and <code>VERSION_ID</code> with a data version from the listing.
                    Run the following with AWS CLI credentials that can read that version. For
                    Spaces, add <code>--endpoint-url</code> with your regional API endpoint.
                </p>
                <CodeExample
                    label="Download a previous object version"
                    language="bash"
                    :code="recover" />
                <p>
                    Open <code>recovered-annual.pdf</code> to verify the contents before uploading
                    it under the original key. Uploading creates a new current version while
                    preserving the available history.
                </p>
            </ProseSection>

            <ProseSection id="configure-retention" title="Choose retention windows">
                <p>
                    By default, keep an overwritten version for 15 days from the write that replaced
                    it. Keep a deleted version for 30 days from the delete marker that replaced it.
                    Core uses the UTC timestamps reported by the provider for those events.
                    Ambiguous timestamps can extend retention.
                </p>
                <p>
                    A current delete marker also follows the deletion window, measured from when S3
                    created it. Once the window ends, the marker can be removed when it is the only
                    entry left for the key. When the same run removes older entries, Core waits for
                    the provider to confirm those deletions before removing the marker. Keeping it
                    until then prevents an older copy from becoming visible again.
                </p>
                <p>
                    Amazon S3 can date a multipart upload from its start and preserve the source
                    timestamp on a replica. A predecessor can become eligible as soon as a
                    long-running upload completes or a replica arrives. If you need a full window
                    from local availability, record that time in your application and use a
                    retention policy that reads that record.
                </p>
                <p>
                    To change the defaults, run
                    <code>php artisan vendor:publish --tag=core-config</code> if your application
                    has no <code>config/core.php</code>. Set the following entry in that file. Use
                    positive integers for both periods.
                </p>
                <CodeExample label="Core retention defaults" language="php" :code="configuration" />
            </ProseSection>

            <ProseSection id="prune-and-schedule" title="Preview and schedule cleanup">
                <p>
                    Core prunes only while bucket versioning is <code>Enabled</code>. Start with a
                    preview and review how many versions are eligible. Apply the same command with
                    <code>--apply</code> to permanently remove those versions.
                </p>
                <CodeExample label="Preview and apply pruning" language="bash" :code="prune" />
                <DocsCallout variant="caution">
                    <template #title>Coordinate permanent version changes</template>
                    <p>
                        Run cleanup while other tools are restricted from permanently deleting
                        individual versions, removing current delete markers, changing versioning,
                        or expiring versions through lifecycle rules. S3 does not offer an atomic
                        check that a version is still noncurrent when deleting by ID. Application
                        uploads and ordinary deletes can continue while versioning is enabled.
                        Coordinate delayed replication and completion of older multipart uploads as
                        well. They can introduce older versions behind a delete marker while a sweep
                        is removing it.
                    </p>
                    <p>
                        Give Core sole ownership of version expiration for the managed prefix.
                        Removing historical versions or markers outside Core can erase the event
                        that determines which retention window applies.
                    </p>
                </DocsCallout>
                <p>
                    Core preserves current data versions and versions with the literal
                    <code>null</code> ID. A retained historical version also keeps the current
                    delete marker in place. If the provider rejects a deletion, the run fails and
                    earlier successful deletions remain permanent. Run another preview before
                    retrying. For large trees, run the pruning job on a queue.
                </p>
                <p>
                    Read-only disks and buckets with MFA Delete enabled support preview. Applying
                    retention requires a writable disk and a bucket that permits deletion by version
                    ID without an MFA token.
                </p>
                <p>
                    Keys containing a carriage return or characters that S3's bulk-delete XML cannot
                    represent safely stop the run. Use disjoint prefixes to process other keys.
                    Handle the named key separately by version ID after confirming it is still
                    noncurrent.
                </p>
                <p>
                    Add the following to <code>routes/console.php</code> and run the Laravel
                    scheduler for your application. The overlap lock uses your configured cache. Run
                    the schedule on one host or use Laravel's single-server scheduling with a shared
                    cache.
                </p>
                <CodeExample label="Run cleanup daily" language="php" :code="schedule" />
            </ProseSection>

            <ProseSection id="queue-large-trees" title="Queue cleanup for a large tree">
                <p>
                    Set a folder depth to divide one sweep into smaller jobs. With depth
                    <code>1</code> under <code>assets/</code>, the root processes files directly
                    under <code>assets/</code> and dispatches one job for each immediate subfolder.
                    At depth <code>0</code>, the job scans everything under its assigned prefix.
                    Deeper paths and folders containing only deleted files are included. Use a
                    trailing slash for a folder prefix.
                </p>
                <p>
                    A Filoquent disk with the default <code>assets</code> base folder stores uploads
                    under hash and upload-ID folders. Start with <code>--depth=1</code> to split by
                    model and attribute hash. Use <code>--depth=2</code> to split further by upload
                    ID if a hash contains many uploads.
                </p>
                <CodeExample
                    label="Preview a folder tree synchronously"
                    language="bash"
                    :code="treePreview" />
                <p>
                    The preview reports totals across the tree in the current process. For routine
                    cleanup, configure a durable Laravel queue and a non-evicting cache with atomic
                    locks. Share a single cache store across workers. This example uses the
                    <code>redis</code> connection and a queue named <code>s3-pruning</code>.
                    Configure queue retry or visibility to exceed the job's 60-second timeout.
                </p>
                <CodeExample
                    label="Queue cleanup and run its worker"
                    language="bash"
                    :code="treeQueue" />
                <p>
                    Core processes small pages and saves a checkpoint before dispatching
                    continuation work. It logs scanned, eligible, and deleted counts for each
                    completed slice. If one key spans two jobs, an expired version used as a cursor
                    can remain until a later sweep. Checkpoints expire after 48 hours. Keep the
                    scheduled interval longer than the time it takes the tree to finish.
                </p>
                <p>
                    Add the following to <code>routes/console.php</code> to start one sweep per disk
                    on a schedule. Give each disk's schedule a distinct name. The scheduler
                    dispatches the root job. Keep the queue worker running to process the subtree
                    and continuation jobs.
                </p>
                <CodeExample
                    label="Schedule one root job for the assets tree"
                    language="php"
                    :code="scheduleTree" />
            </ProseSection>

            <ProseSection id="use-the-facade" title="Use the facade in Laravel">
                <p>
                    Run this example in an application command. It reads the status, shows up to ten
                    history entries, counts the matching versions, and previews cleanup. The preview
                    reports how many entries it scanned and found eligible.
                </p>
                <CodeExample
                    label="Inspect history and preview cleanup"
                    language="php"
                    :code="facade" />
                <p>
                    Call <code>enable()</code> or <code>suspend()</code> on the same bucket instance
                    to change status. Pass <code>apply: true</code> to <code>prune()</code> to apply
                    retention and report confirmed deletions.
                </p>
            </ProseSection>

            <ProseSection id="command-actions" title="Command actions">
                <DocsTable
                    caption="S3 versioning actions"
                    :columns="['Action', 'Result']"
                    :rows="actions" />
                <p>
                    See the
                    <DocsLink
                        href="https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html"
                        >Amazon S3 versioning guide</DocsLink
                    >
                    and
                    <DocsLink
                        href="https://docs.digitalocean.com/products/spaces/how-to/enable-versioning/"
                        >DigitalOcean Spaces versioning guide</DocsLink
                    >
                    for provider-specific behavior and permissions.
                </p>
            </ProseSection>
        </div>
    </article>
</template>

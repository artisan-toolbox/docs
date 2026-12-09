<script setup>
import PackageGuideHeader from '@/components/docs/PackageGuideHeader.vue';
import ProseSection from '@/components/docs/ProseSection.vue';
import DocsLink from '@/components/docs/DocsLink.vue';
import CodeExample from '@/components/docs/CodeExample.vue';
import { findNavigationItem } from '@/lib/docsNavigation';

defineProps({
    page: { type: Object, required: true },
    navigation: { type: Array, required: true },
});

const layout = `assets/<model-column-hash>/<upload-uuid-v4>/original.jpg
assets/<model-column-hash>/<upload-uuid-v4>/preview.jpg
assets/<model-column-hash>/<upload-uuid-v4>/variants/<write-uuid-v4>/thumbnail.jpg`;
const prepare = `php artisan filoquent:prepare-index SCOPE --limit=1000
php artisan filoquent:prepare-index SCOPE --limit=1000 --apply`;
const previousDisk = `use App\\Models\\Document;
use ArtisanToolbox\\Filoquent\\Filoquent;

// Add to the maintenance array in config/filoquent.php.
'aliases' => [
    Filoquent::ownerAlias(
        Document::class,
        'attachment',
        Document::class,
        'attachment',
        disk: 'local',
    ),
],`;
</script>

<template>
    <article class="flex min-w-0 flex-col gap-10">
        <PackageGuideHeader :page="page" />
        <div data-document-content class="flex min-w-0 flex-col gap-10">
            <ProseSection id="ownership" title="How Filoquent stores an upload">
                <p>
                    The model's JSON column is the source of truth for ownership. Under the base
                    path, Filoquent hashes the fully qualified model class and column. Each new
                    upload uses a random UUIDv4 directory. Originals and generated variants share
                    the upload directory.
                </p>
                <CodeExample label="Example storage layout" :code="layout" />
                <p>
                    A replacement receives a new UUID. Variant regeneration appends a unique write
                    directory under the existing UUID and keeps previously stored files in place.
                </p>
            </ProseSection>
            <ProseSection id="sql-states" title="What the maintenance tables track">
                <p>
                    <code>filoquent_quarantine</code> tracks storage objects with no confirmed
                    owner. <code>filoquent_assetless</code> tracks owner references with missing
                    files. A normal upload stores its references on the model.
                </p>
            </ProseSection>
            <ProseSection id="transactions" title="What happens when a save fails">
                <p>
                    Filoquent writes the files before the owner JSON. It throws if storage refuses a
                    file. If SQL later rolls back, successfully written objects can remain in
                    storage. The collector can discover them, and the quarantine period gives
                    outstanding writes and restores time to settle.
                </p>
                <p>
                    Assign files before entering save observers. Use model saves for uploads. Bulk
                    query updates bypass the model lifecycle. <code>replicate()</code> skips file
                    fields, and <code>saveOrIgnore()</code> rejects pending uploads. Save before
                    serializing or queueing a model with pending files.
                </p>
            </ProseSection>
            <ProseSection id="journal" title="Prepare historical manifests">
                <p>
                    After backing up historical files and applying the managed UUID index, get the
                    scope ID from <code>filoquent:status --routes</code>. Replace
                    <code>SCOPE</code> with that ID. Review the first command's report before
                    applying a batch.
                </p>
                <CodeExample
                    label="Preview and prepare a batch of historical JSON"
                    :code="prepare" />
                <p>
                    Continue with the last owner key using <code>--after</code>. Preparation updates
                    the JSON format while preserving paths and URLs. Historical files without
                    authenticated storage evidence remain outside automatic removal.
                </p>
            </ProseSection>
            <ProseSection id="health" title="Review missing files">
                <p>
                    Use the
                    <DocsLink :href="findNavigationItem(navigation, 'filoquent/health').href"
                        >health audit and dashboard</DocsLink
                    >
                    when the record still exists and the file is missing.
                </p>
            </ProseSection>
            <ProseSection id="prune" title="Review orphans before removal">
                <p>
                    Use
                    <DocsLink
                        :href="findNavigationItem(navigation, 'filoquent/garbage-collection').href"
                        >discovery, daily verification, and prune</DocsLink
                    >
                    when the bytes still exist and the record no longer references them.
                </p>
            </ProseSection>
            <ProseSection id="move-subpath" title="Keep historical routes">
                <p>
                    <DocsLink :href="findNavigationItem(navigation, 'filoquent/rename-owners').href"
                        >Register the historical owner route</DocsLink
                    >
                    when a model or column name changes. New writes use the new hash.
                </p>
                <p>
                    With the
                    <DocsLink
                        :href="
                            findNavigationItem(navigation, 'filoquent/configuration').href +
                            '#field-storage'
                        "
                        >field storage options preview</DocsLink
                    >, maintenance discovers the disk configured for each field. If you change
                    <code>attachment</code> on <code>Document</code> from <code>local</code> to
                    <code>s3</code>, add this entry to <code>filoquent.maintenance.aliases</code> to
                    keep scanning <code>local</code> for that field. Keep both disks configured
                    while stored files still use them.
                </p>
                <CodeExample
                    label="Keep maintenance discovery on the previous disk"
                    language="php"
                    :code="previousDisk" />
                <p>
                    From the application root, run
                    <code>php artisan filoquent:status --routes</code>. The route list includes the
                    field on both disks.
                </p>
            </ProseSection>
            <ProseSection id="missing-tables" title="Handle unavailable owner scopes">
                <p>
                    An owner route that discovery cannot verify is outside the collector's removal
                    scope. Restore access and verify the correct writer, declaration, and index
                    before applying maintenance.
                </p>
            </ProseSection>
            <ProseSection id="scale" title="Use indexed lookups for large scopes">
                <p>
                    The writer looks up upload UUIDs in batches through the managed index. MySQL
                    indexes an invisible virtual column derived from the JSON. PostgreSQL and SQLite
                    index the JSON expression directly. The collector checks the exact stored path
                    in the matching JSON, including variant paths. For large inventories, prefer S3
                    pagination over local directory traversal. See
                    <DocsLink
                        :href="
                            findNavigationItem(navigation, 'filoquent/how-it-works').href +
                            '#ownership-lookup'
                        "
                        >how a storage key leads back to its owner</DocsLink
                    >.
                </p>
            </ProseSection>
            <ProseSection id="boundaries" title="Keep ownership changes in the application">
                <p>
                    Copy a file by assigning its bytes as a new source. Keep old disks configured
                    while saved JSON still references them. An unsigned object placed in a managed
                    folder stays outside automatic deletion.
                </p>
            </ProseSection>
        </div>
    </article>
</template>

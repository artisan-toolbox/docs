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

const migration = `Schema::table('documents', function (Blueprint $table): void {
    $table->renameFiloquentColumn('attachment', 'file');
});`;
const preview = `php artisan filoquent:make-owner-rename 'App\\Models\\Document' attachment 'App\\Models\\Article' file`;
const verify = `php artisan filoquent:verify-owner-rename 'App\\Models\\Document' attachment 'App\\Models\\Article' file --owner-key=42`;
const alias = `'aliases' => [
    [
        'from_model' => 'App\\\\Models\\\\Document',
        'from_column' => 'attachment',
        'to_model' => 'App\\\\Models\\\\Article',
        'to_column' => 'file',
        'connection' => 'sqlite',
        'disk' => 'local',
        'base_path' => 'assets',
    ],
],`;
</script>

<template>
    <article class="flex min-w-0 flex-col gap-10">
        <PackageGuideHeader :page="page" />
        <div data-document-content class="flex min-w-0 flex-col gap-10">
            <ProseSection id="passive-preview" title="Keep existing file paths after a rename">
                <p>
                    New writes use the hash of the new model and column. Keep a historical alias so
                    maintenance can still find files under the previous hash.
                </p>
            </ProseSection>
            <ProseSection id="prerequisites" title="Prepare the rename">
                <p>
                    Pause affected maintenance jobs and wait for running work to finish. Back up the
                    owner JSON and its files. Stop writers that still use the old schema before
                    renaming a column.
                </p>
            </ProseSection>
            <ProseSection id="model-class" title="Rename a model on the same table">
                <p>
                    For <code>Document</code> renamed to <code>Article</code>, keep the writer
                    connection and table unchanged. If Eloquent would infer a new table, set
                    <code>protected $table = 'documents';</code> on <code>Article</code>. For a
                    class-only rename, pass the same column name on both sides of the command and
                    save the alias.
                </p>
            </ProseSection>
            <ProseSection id="file-column" title="Rename an indexed file column">
                <p>
                    Declare <code>file</code> on <code>Article</code>. Use the Blueprint helper to
                    rename the column and rebuild the index. Reverse the arguments in the
                    migration's <code>down()</code> method.
                </p>
                <CodeExample label="Rename attachment to file" language="php" :code="migration" />
            </ProseSection>
            <ProseSection id="detect" title="Preview a combined model and column rename">
                <p>
                    From the application root, run the command after declaring the target model and
                    field. For a column rename, optionally add <code>--write</code> to generate the
                    reversible migration. For a class-only rename, record the alias printed by the
                    command.
                </p>
                <CodeExample
                    label="Preview the Document attachment to Article file rename"
                    :code="preview" />
                <p>
                    Pass <code>--disk</code> and <code>--base-path</code> when the defaults differ
                    from the historical route. With the
                    <DocsLink
                        :href="
                            findNavigationItem(navigation, 'filoquent/configuration').href +
                            '#field-storage'
                        "
                        >field storage options preview</DocsLink
                    >, the command can infer the original disk from a source model that still
                    declares the old field. Review <strong>Original prefix</strong> for the
                    historical location and <strong>Current prefix</strong> for the destination
                    field's current disk and base path.
                </p>
            </ProseSection>
            <ProseSection id="select-resolution" title="Register the historical alias">
                <p>
                    Copy the emitted alias to <code>filoquent.maintenance.aliases</code>. Use your
                    real disk, writer connection, and base path. Keep every historical hash that
                    still has files.
                </p>
                <CodeExample
                    label="Record the prior owner route on a local SQLite application"
                    language="php"
                    :code="alias" />
                <p>
                    To build the array in PHP, call
                    <code
                        >Filoquent::ownerAlias($oldModel, 'attachment', Article::class,
                        'file')</code
                    >. Pass the former fully qualified class name as <code>$oldModel</code>. The
                    helper returns the alias for configuration.
                </p>
            </ProseSection>
            <ProseSection id="table-migration" title="Keep the original physical table">
                <p>
                    The helper covers models and columns on the same physical table and writer.
                    Treat a table or writer move as a separate migration. Verify its data, index,
                    and historical routes before resuming maintenance.
                </p>
            </ProseSection>
            <ProseSection id="postgresql" title="Verify the writer and lookup index">
                <p>
                    Use <code>filoquent:status --routes</code> to verify the configured writer. On
                    PostgreSQL, keep the intended schema on the writer's search path and ensure
                    maintenance can see every owner row.
                </p>
            </ProseSection>
            <ProseSection
                id="rename-resolution"
                title="Verify a stored file on the historical route">
                <p>
                    After running the migration, replace <code>42</code> with a known owner key that
                    still references a file from the original hash. Verify the historical route and
                    its stored file before applying cleanup. Pass the original disk and base path
                    with <code>--disk</code> and <code>--base-path</code> if the route requires
                    them.
                </p>
                <CodeExample label="Verify the old route for a known owner" :code="verify" />
            </ProseSection>
            <ProseSection id="restoration" title="Reverse the rename">
                <p>
                    Pause maintenance again before rollback. Restore the model declaration and index
                    with the reverse migration. Keep aliases for both hashes if either contains
                    data.
                </p>
            </ProseSection>
            <ProseSection id="verify" title="Resume cleanup">
                <p>
                    Confirm a new upload uses the new hash and the old file still reads from its
                    saved path. Then resume
                    <DocsLink
                        :href="findNavigationItem(navigation, 'filoquent/garbage-collection').href"
                        >discovery, verification, and pruning</DocsLink
                    >.
                </p>
            </ProseSection>
        </div>
    </article>
</template>

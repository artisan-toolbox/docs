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

const index = `Schema::table('documents', function (Blueprint $table): void {
    $table->indexFiloquentColumn('attachment');
});`;
const drop = `Schema::table('documents', function (Blueprint $table): void {
    $table->dropFiloquentColumn('attachment');
});`;
const discover = `php artisan filoquent:status --routes
php artisan filoquent:gc
php artisan filoquent:gc --apply`;
const verify = `php artisan filoquent:verify-quarantine --apply
php artisan filoquent:prune`;
const schedule = `use Illuminate\\Support\\Facades\\Schedule;

Schedule::command('filoquent:gc --apply --queue --minutes=300')
    ->dailyAt('00:00')->timezone('UTC')->withoutOverlapping();
Schedule::command('filoquent:verify-quarantine --apply')
    ->dailyAt('06:00')->timezone('UTC')->withoutOverlapping();
Schedule::command('filoquent:prune --apply')
    ->dailyAt('08:00')->timezone('UTC')->withoutOverlapping();`;
</script>

<template>
    <article class="flex min-w-0 flex-col gap-10">
        <PackageGuideHeader :page="page" />
        <div data-document-content class="flex min-w-0 flex-col gap-10">
            <ProseSection id="passive-preview" title="Find files with no owner">
                <p>
                    Discovery lists storage objects and checks their upload IDs against model JSON
                    on the database writer. Quarantine records files that have verifiable ownership
                    evidence and no matching reference. The files stay in their original locations
                    until prune qualifies them.
                </p>
            </ProseSection>
            <ProseSection id="prerequisites" title="Prepare the database and disk">
                <p>
                    Run the package migration on each writer. On MySQL, PostgreSQL, and SQLite,
                    <code>$table-&gt;filoquent('attachment')</code> creates a JSON column and its
                    upload UUID index. The collector uses the index to match storage paths to their
                    owners.
                </p>
                <p>
                    For an existing JSON column, add the index in an application migration. Run the
                    same migration if you installed the earlier preview's MySQL expression index.
                    The helper replaces that index and preserves the JSON.
                </p>
                <CodeExample
                    label="Index the upload UUID in an existing JSON column"
                    language="php"
                    :code="index" />
                <p>
                    If a migration adds a file column to an existing table, use the following in its
                    <code>down()</code> method to drop the index and column together.
                </p>
                <CodeExample
                    label="Roll back an added Filoquent column"
                    language="php"
                    :code="drop" />
                <p>
                    Use a root dedicated to this application and a stable signing key. For existing
                    beta manifests,
                    <DocsLink
                        :href="
                            findNavigationItem(navigation, 'filoquent/storage').href + '#journal'
                        "
                        >prepare historical JSON</DocsLink
                    >
                    before enabling removal.
                </p>
            </ProseSection>
            <ProseSection id="run" title="Preview and record candidates">
                <p>
                    From the application root, list your model-column routes. Discovery starts with
                    <code>app/Models</code> and adds any configured locations or classes. It
                    inventories the hash for each discovered declaration. Use <code>--hash</code> or
                    <code>--connection</code> to narrow a run.
                </p>
                <CodeExample
                    label="List routes and preview discovery before applying it"
                    :code="discover" />
                <p>
                    First review the candidate count. Run discovery with <code>--apply</code> to
                    record candidates without deleting bytes.
                </p>
            </ProseSection>
            <ProseSection id="pending" title="Verify daily absence, then prune">
                <CodeExample label="Record daily checks and preview pruning" :code="verify" />
                <p>
                    Run verification every UTC day. A missed date restarts the streak at the next
                    confirmed absence. A matching reference clears the quarantine row. References on
                    soft-deleted models count as live.
                </p>
                <p>
                    Apply prune after reviewing its preview. Removal requires 30 consecutive
                    verified dates, at least 30 full elapsed days, a final lookup on the writer, and
                    a match to the same authenticated storage object.
                </p>
                <CodeExample
                    label="Remove qualified, verified objects"
                    code="php artisan filoquent:prune --apply" />
            </ProseSection>
            <ProseSection id="uncertainty" title="Investigate incomplete work">
                <p>
                    Check warnings when a route is skipped. An unavailable writer, unreadable disk,
                    ambiguous owner, missing index, or changed storage identity blocks removal.
                    Confirm each scope with <code>filoquent:status --routes</code> after changing
                    models or storage.
                </p>
            </ProseSection>
            <ProseSection id="schedule" title="Schedule a nightly run">
                <p>
                    For queued discovery, configure an asynchronous queue and a shared persistent
                    cache. Start workers with
                    <code>php artisan queue:work --queue=filoquent</code> when using the default
                    queue name. Add the example to <code>routes/console.php</code> and run Laravel's
                    scheduler.
                </p>
                <CodeExample
                    label="Schedule discovery, verification, and pruning in UTC"
                    language="php"
                    :code="schedule" />
                <p>
                    Allow enough time for the worker queue and today's verification before pruning.
                    On multiple scheduler hosts, add <code>onOneServer()</code> with the shared
                    cache.
                </p>
            </ProseSection>
            <ProseSection id="limits" title="Inventory large S3 scopes in pages">
                <p>
                    Use a general-purpose S3 bucket for large installations. S3 runs start with 16
                    prefixes per model-column hash, one for each possible first UUID character. Each
                    job reads bounded pages and can continue from the last completed page until its
                    time budget expires.
                </p>
                <p>
                    <code>--pages</code> caps pages per job or inline partition.
                    <code>--minutes</code> sets the run budget. Local disks enumerate physical
                    directories. Use S3 for very large collections, especially for applications
                    hosted on Windows.
                </p>
            </ProseSection>
        </div>
    </article>
</template>

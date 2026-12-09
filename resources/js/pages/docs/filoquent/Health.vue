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

const gate = `use App\\Models\\User;
use Illuminate\\Support\\Facades\\Gate;

// In AppServiceProvider::boot().
Gate::define('viewFiloquent', fn (User $user): bool => $user->getKey() === 1);`;
const commands = `php artisan filoquent:health
php artisan filoquent:health --apply
php artisan filoquent:health --issues --apply`;
const notify = `php artisan filoquent:health --apply --notify
php artisan filoquent:prune --apply --notify`;
const schedule = `use Illuminate\\Support\\Facades\\Schedule;

Schedule::command('filoquent:health --apply')
    ->dailyAt('03:00')->timezone('UTC')->withoutOverlapping()->runInBackground();`;
</script>

<template>
    <article class="flex min-w-0 flex-col gap-10">
        <PackageGuideHeader :page="page" />
        <div data-document-content class="flex min-w-0 flex-col gap-10">
            <ProseSection id="management-preview" title="Open the maintenance dashboard">
                <p>
                    Visit <code>/filoquent</code> in your application to see quarantine entries and
                    missing files. Access is open in <code>local</code>. In other environments,
                    define a <code>viewFiloquent</code> gate in
                    <code>AppServiceProvider::boot()</code>. This example permits the authenticated
                    user with integer ID <code>1</code>. Replace that condition with your
                    application rule.
                </p>
                <CodeExample label="Authorize a maintenance operator" language="php" :code="gate" />
            </ProseSection>
            <ProseSection
                id="find-files"
                title="Find a file in quarantine or in the health results">
                <p>
                    Run the package migrations on each maintenance connection, then open
                    <code>/filoquent</code>. Search for the complete filename, such as
                    <code>preview.webp</code>, or the full path relative to the disk. Enter the
                    exact spelling and letter case. Use the disk filter to narrow both lists.
                </p>
                <p>
                    Each list shows up to 25 rows. Its page controls keep the filters and the other
                    list's position. The dashboard uses indexed lookups and cursors without counting
                    every result. Select a filename to open its full storage path.
                </p>
                <p>
                    Select <strong>Acknowledge</strong> on a missing-file finding to remove it from
                    open warnings. Switch to <strong>Acknowledged</strong> under
                    <strong>Missing files</strong> to review it again. A successful check after the
                    file returns clears that finding.
                </p>
            </ProseSection>
            <ProseSection id="prerequisites" title="Give the audit access to its inputs">
                <p>
                    Run the package migration on each participating writer and give Laravel read
                    access to the disks recorded in the owner JSON. The audit includes soft-deleted
                    owner rows.
                </p>
            </ProseSection>
            <ProseSection id="status" title="List the scope IDs">
                <CodeExample
                    label="List discovered models and scope revisions"
                    code="php artisan filoquent:status --routes" />
            </ProseSection>
            <ProseSection id="run" title="Check the files models reference">
                <CodeExample
                    label="Preview, record, and revisit missing-file findings"
                    :code="commands" />
                <p>
                    Use <code>--apply</code> to record findings in <code>filoquent_assetless</code>.
                    Use <code>--issues --apply</code> to revisit existing findings. These commands
                    leave owner JSON and stored files intact.
                </p>
            </ProseSection>
            <ProseSection id="coverage" title="Resume a bounded audit">
                <p>
                    With <code>--limit</code>, the command prints the scope, cursor, and starting
                    upper bound for a partial scan. Pass these values to <code>--scope</code>,
                    <code>--after</code>, and <code>--through</code> to continue the same scan. Use
                    <code>--connection</code> to select a writer.
                </p>
            </ProseSection>
            <ProseSection id="results" title="Read the result">
                <p>
                    Exit code <code>0</code> means the completed work found no open missing files or
                    inconclusive checks. Code <code>1</code> indicates an open finding, an
                    inconclusive result, or a failed run. Code <code>2</code> indicates invalid
                    options. Treat an unavailable disk or failed probe as inconclusive.
                </p>
            </ProseSection>
            <ProseSection id="logs" title="Send email summaries and review logs">
                <p>
                    Set <code>filoquent.maintenance.recipients</code> and configure Laravel mail.
                    Pass <code>--notify</code> to an applied health or prune run. Read normal totals
                    at info level and exceptions or open findings at warning level.
                </p>
                <CodeExample label="Send a summary after an applied run" :code="notify" />
            </ProseSection>
            <ProseSection id="schedule" title="Schedule the health audit">
                <p>
                    Add this schedule to <code>routes/console.php</code>. Use a shared cache and
                    <code>onOneServer()</code> when multiple hosts run the scheduler.
                </p>
                <CodeExample
                    label="Schedule the nightly missing-file audit"
                    language="php"
                    :code="schedule" />
            </ProseSection>
            <ProseSection id="boundaries" title="Follow up on unreferenced files">
                <p>
                    Health starts with a model reference and checks storage for its bytes.
                    <DocsLink
                        :href="findNavigationItem(navigation, 'filoquent/garbage-collection').href"
                        >Garbage collection</DocsLink
                    >
                    starts with storage and checks for a model reference.
                </p>
            </ProseSection>
        </div>
    </article>
</template>

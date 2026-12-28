<script setup>
import PackageGuideHeader from '@/components/docs/PackageGuideHeader.vue';
import ProseSection from '@/components/docs/ProseSection.vue';
import DocsLink from '@/components/docs/DocsLink.vue';
import Requirements from '@/components/docs/Requirements.vue';
import FiloquentInstall from '@/components/docs/filoquent/FiloquentInstall.vue';
import FileExample from '@/components/docs/filoquent/FileExample.vue';
import { findNavigationItem } from '@/lib/docsNavigation';

defineProps({
    page: { type: Object, required: true },
    navigation: { type: Array, required: true },
});
</script>

<template>
    <article class="flex min-w-0 flex-col gap-10">
        <PackageGuideHeader :page="page" />
        <div data-document-content class="flex min-w-0 flex-col gap-10">
            <Requirements :items="page.requirements">
                <p>
                    Use a Laravel 13 application with a database and a writable disk. Run the
                    commands from the application root.
                </p>
            </Requirements>
            <ProseSection id="install-source" title="Install with Composer">
                <FiloquentInstall :metadata="page.package" />
            </ProseSection>
            <ProseSection
                id="manual-provider"
                title="Register the provider if discovery is disabled">
                <p>
                    Laravel discovers Filoquent automatically. If your application disables package
                    discovery, add
                    <code>ArtisanToolbox\Filoquent\FiloquentServiceProvider::class</code> to
                    <code>bootstrap/providers.php</code>. Filoquent is a PHP package with a Blade
                    dashboard.
                </p>
            </ProseSection>
            <ProseSection id="configuration" title="Choose the upload disk">
                <p>
                    The quickstart uses Laravel's default disk and the
                    <code>assets</code> directory. To select another configured disk, set
                    <code>FILOQUENT_FILESYSTEM</code> before saving the first file.
                </p>
                <p>
                    <DocsLink :href="findNavigationItem(navigation, 'filoquent/configuration').href"
                        >Filesystem and naming settings</DocsLink
                    >
                </p>
            </ProseSection>
            <FileExample />
            <ProseSection id="migration-baseline" title="Install the maintenance tables">
                <p>
                    <code>php artisan migrate</code> also creates
                    <code>filoquent_quarantine</code> and <code>filoquent_assetless</code>. Run it
                    on each writer connection that participates in maintenance. Applications that
                    manage their own migration copies can use
                    <code>php artisan vendor:publish --tag=filoquent-migrations</code>.
                </p>
            </ProseSection>
            <ProseSection id="ownership-gates" title="Upgrade from a beta release to version 1">
                <p>
                    If you already use the maintenance tables and UUID indexes from
                    <code>1.0.0-beta.10</code>, use the Composer command above. Version 1.0.0
                    introduces no new migrations. If you customized the dashboard views, pass the
                    filtered <code>total</code> to each report and keep
                    <code>$activeConnection</code>
                    available for the temporary link forms.
                </p>
                <p>
                    If you still use the upload ledger or Redis recovery journal, complete these
                    steps before resuming cleanup.
                </p>
                <ol>
                    <li>
                        Pause the old maintenance jobs. Back up the owner JSON and files together.
                        Preserve the application's migration history.
                    </li>
                    <li>
                        Update Filoquent with Composer and run its maintenance migrations on each
                        writer. Existing package tables stay in place. Replace scheduled calls to
                        <code>filoquent:resolve-pending</code> with the maintenance workflow.
                    </li>
                    <li>
                        Add the managed UUID index to existing file columns and inspect discovery
                        with
                        <code>php artisan filoquent:status --routes</code>. Prepare existing
                        manifests in batches with <code>filoquent:prepare-index</code>.
                    </li>
                    <li>
                        Verify renamed owners and preview cleanup before enabling applied commands.
                        Existing assets keep their saved disk and path.
                    </li>
                </ol>
                <p>
                    <DocsLink
                        :href="
                            findNavigationItem(navigation, 'filoquent/storage').href + '#journal'
                        "
                        >Prepare historical manifests</DocsLink
                    >
                </p>
            </ProseSection>
            <ProseSection id="agent-guidance" title="Install optional Boost guidance">
                <p>
                    If Laravel Boost is installed, run <code>php artisan boost:install</code> to
                    discover the bundled <code>filoquent-development</code> skill. The 1.0.0 skill
                    still calls the field storage options and dashboard controls previews. Both are
                    available in the stable release.
                </p>
            </ProseSection>
            <ProseSection id="next-steps" title="Next steps">
                <p>
                    <DocsLink :href="findNavigationItem(navigation, 'filoquent/how-it-works').href"
                        >Follow the saved file through storage and the database</DocsLink
                    >, or
                    <DocsLink :href="findNavigationItem(navigation, 'filoquent/files').href"
                        >assign, read, or replace another file</DocsLink
                    >.
                </p>
            </ProseSection>
        </div>
    </article>
</template>

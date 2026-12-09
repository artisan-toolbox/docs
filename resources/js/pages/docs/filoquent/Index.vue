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
            <ProseSection>
                <p>
                    Filoquent gives an Eloquent attribute a file. Assign an upload, local file, or
                    stream, then save the model. Filoquent stores the bytes and writes their
                    references to the model's JSON column. On MySQL, PostgreSQL, and SQLite, the
                    migration helper also creates the index that lets the collector find the owner
                    of a stored file.
                </p>
                <p>
                    <DocsLink :href="findNavigationItem(navigation, 'filoquent/how-it-works').href">
                        How Filoquent works, from an upload to its owner record
                    </DocsLink>
                </p>
            </ProseSection>
            <Requirements :items="page.requirements" />
            <ProseSection id="installation" title="Install Filoquent">
                <p>Start in a Laravel 13 application. Run Composer from the application root.</p>
                <FiloquentInstall :metadata="page.package" />
                <p>
                    <DocsLink :href="findNavigationItem(navigation, 'filoquent/installation').href"
                        >Installation and upgrades</DocsLink
                    >
                </p>
            </ProseSection>
            <FileExample />
            <ProseSection id="guides" title="Next steps">
                <ul>
                    <li>
                        <DocsLink :href="findNavigationItem(navigation, 'filoquent/files').href"
                            >Assign, read, replace, and clear files</DocsLink
                        >
                    </li>
                    <li>
                        <DocsLink :href="findNavigationItem(navigation, 'filoquent/storage').href"
                            >Recover from a failed save or investigate a storage mismatch</DocsLink
                        >
                    </li>
                </ul>
            </ProseSection>
        </div>
    </article>
</template>

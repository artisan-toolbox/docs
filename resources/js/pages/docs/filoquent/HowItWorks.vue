<script setup>
import DocsLink from '@/components/docs/DocsLink.vue';
import PackageGuideHeader from '@/components/docs/PackageGuideHeader.vue';
import ProseSection from '@/components/docs/ProseSection.vue';
import SiteIcon from '@/components/site/SiteIcon.vue';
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
            <ProseSection id="save" title="What happens when you save a file?">
                <p>
                    In the
                    <DocsLink
                        :href="
                            findNavigationItem(navigation, 'filoquent/installation').href +
                            '#first-file'
                        "
                        >first-file example</DocsLink
                    >, <code>Document</code> owns an attachment. The disk holds its bytes. The
                    <code>documents.attachment</code> JSON column records which files belong to that
                    document.
                </p>
                <ol
                    class="grid gap-5 sm:grid-cols-3 [&_li]:border-t-2 [&_li]:border-brand-500 [&_li]:pt-3 [&_strong]:block [&_strong]:text-slate-950 dark:[&_strong]:text-white">
                    <li>
                        <strong>1. Assign the source</strong>
                        Assigning the file to <code>$document-&gt;attachment</code> takes a
                        temporary copy of its contents.
                    </li>
                    <li>
                        <strong>2. Write the files</strong>
                        On <code>save()</code>, Filoquent runs any upload middleware and writes its
                        output under a new upload UUID.
                    </li>
                    <li>
                        <strong>3. Save the references</strong>
                        Eloquent saves the upload UUID, disk, root, and each variant's relative path
                        in the owner row.
                    </li>
                </ol>
                <p>
                    If storage rejects a write, the save fails. If the database rolls back after the
                    files reach storage, those files can outlive the transaction. Replacing or
                    clearing an attachment can also leave files without a reference.
                </p>
            </ProseSection>
            <ProseSection
                id="ownership-lookup"
                title="How does a storage key lead back to its owner?">
                <p>
                    On MySQL, PostgreSQL, and SQLite,
                    <code>$table-&gt;filoquent('attachment')</code> creates the JSON column and its
                    upload UUID index in the same migration. The database maintains the index as the
                    JSON changes. If a table already has a plain JSON file column, use
                    <DocsLink
                        :href="
                            findNavigationItem(navigation, 'filoquent/garbage-collection').href +
                            '#prerequisites'
                        "
                        ><code>indexFiloquentColumn()</code> in an upgrade migration</DocsLink
                    >.
                </p>
                <figure
                    class="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                    <picture>
                        <source
                            media="(max-width: 600px)"
                            width="784"
                            height="1444"
                            srcset="/images/packages/filoquent/storage-lookup-mobile.png" />
                        <img
                            src="/images/packages/filoquent/storage-lookup.png"
                            alt="The UUID in a storage key identifies candidate owner JSON. The matching variant path confirms that the owner still references this file."
                            width="1560"
                            height="988"
                            loading="lazy"
                            class="block h-auto w-full" />
                    </picture>
                    <figcaption
                        class="border-t border-slate-200 px-4 py-3 text-sm dark:border-slate-700">
                        Here <code>users.avatar</code> contains the UUID from the S3 key. Its
                        <code>preview</code> entry points to <code>preview.webp</code> under that
                        same upload directory.
                    </figcaption>
                </figure>
                <p>
                    The model class and column determine the hash in each storage key. For that
                    scope, the collector groups listed keys by upload UUID and looks up batches of
                    up to 250 UUIDs on the database writer. It compares each listed path with the
                    variant paths reconstructed from the matching JSON. A soft-deleted owner still
                    counts.
                </p>
            </ProseSection>
            <ProseSection id="maintenance" title="Which side is missing?">
                <p>
                    A missing file and an orphaned file need different evidence. Each check starts
                    from the side that still exists.
                </p>
                <div class="grid gap-4 sm:grid-cols-2">
                    <div class="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
                        <p
                            class="flex items-center gap-2 font-semibold text-slate-950 dark:text-white">
                            Database <SiteIcon name="arrow-right" size="sm" /> <span class="sr-only"
                                >to</span
                            >
                            storage
                        </p>
                        <p class="mt-2">
                            The
                            <DocsLink
                                :href="findNavigationItem(navigation, 'filoquent/health').href"
                                >health audit</DocsLink
                            >
                            reads owner rows in primary-key order and checks the disk and path of
                            each variant. An applied audit records a confirmed missing file in
                            <code>filoquent_assetless</code>. An unavailable disk leaves the result
                            inconclusive.
                        </p>
                    </div>
                    <div class="rounded-lg border border-slate-200 p-4 dark:border-slate-700">
                        <p
                            class="flex items-center gap-2 font-semibold text-slate-950 dark:text-white">
                            Storage <SiteIcon name="arrow-right" size="sm" /> <span class="sr-only"
                                >to</span
                            >
                            database
                        </p>
                        <p class="mt-2">
                            The
                            <DocsLink
                                :href="
                                    findNavigationItem(navigation, 'filoquent/garbage-collection')
                                        .href
                                "
                                >garbage collector</DocsLink
                            >
                            starts with files on the disk. If the writer has no matching reference
                            and Filoquent can authenticate the object, an applied scan records it in
                            <code>filoquent_quarantine</code>. The bytes stay in place.
                        </p>
                    </div>
                </div>
                <p>
                    On S3, discovery lists each model-column hash in 16 prefixes, one for each first
                    hexadecimal digit of the UUID. An applied scan saves its continuation token and
                    last key after a successful page. If S3 rejects an expired token, the listing
                    resumes after that key. Local disks instead resume at a completed upload
                    directory.
                </p>
            </ProseSection>
            <ProseSection id="quarantine" title="When can Filoquent remove an orphan?">
                <ol class="list-decimal space-y-3 pl-6">
                    <li>
                        <strong>Discover.</strong> An applied scan records the first confirmed
                        absence and the object's identity.
                    </li>
                    <li>
                        <strong>Verify each UTC day.</strong> A restored reference clears the
                        quarantine entry. A missed date restarts the streak at the next confirmed
                        absence.
                    </li>
                    <li>
                        <strong>Prune.</strong> The object needs at least 30 consecutive verified
                        dates, including today, and 30 full elapsed days since the start of the
                        streak. Before removal, Filoquent rechecks the writer and verifies that the
                        stored object still matches its recorded identity.
                    </li>
                </ol>
                <p>
                    For the preview commands, queue setup, and schedule, see
                    <DocsLink
                        :href="
                            findNavigationItem(navigation, 'filoquent/garbage-collection').href +
                            '#run'
                        "
                        >collect orphaned uploads</DocsLink
                    >.
                </p>
            </ProseSection>
        </div>
    </article>
</template>

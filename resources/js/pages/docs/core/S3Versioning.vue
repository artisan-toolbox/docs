<script setup>
import CodeExample from '@/components/docs/CodeExample.vue';
import DocsLink from '@/components/docs/DocsLink.vue';
import PackageGuideHeader from '@/components/docs/PackageGuideHeader.vue';
import ProseSection from '@/components/docs/ProseSection.vue';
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
            <ProseSection id="connect-a-bucket" title="Connect a bucket">
                <p>
                    Start in the root of a Laravel application with Core 1.6.1 or later. Follow the
                    <DocsLink :href="findNavigationItem(navigation, 'core/installation').href"
                        >Core installation guide</DocsLink
                    >
                    if you need to install Core.
                </p>
                <p>
                    Install the optional <code>league/flysystem-aws-s3-v3</code> adapter with the
                    <code>^3.25.1</code> constraint. Configure a writable disk named
                    <code>s3</code> with the <code>s3</code> driver, a test bucket, and credentials.
                    Leave its root and prefix empty. Follow
                    <DocsLink
                        href="https://laravel.com/php/docs/13.x/filesystem#s3-driver-configuration"
                        >Laravel's S3 driver setup</DocsLink
                    >.
                </p>
                <p>
                    On AWS, the credentials need <code>s3:PutBucketVersioning</code>.
                    <code>suspend</code> also needs <code>s3:GetBucketVersioning</code>. Versioning
                    applies to the whole bucket. Omit <code>--disk</code> to use
                    <code>core.s3_versioning.disk</code>, which defaults to <code>s3</code>.
                </p>
            </ProseSection>

            <ProseSection id="enable-versioning" title="Enable versioning">
                <CodeExample
                    label="Enable versioning"
                    language="bash"
                    code="php artisan core:s3-versioning enable --disk=s3" />
                <p>
                    On success, Artisan prints <code>Requested Enabled bucket versioning.</code>
                    After enabling versioning for the first time on AWS, wait 15 minutes before
                    writing or deleting objects. See the
                    <DocsLink
                        href="https://docs.aws.amazon.com/AmazonS3/latest/API/API_PutBucketVersioning.html"
                        >AWS guidance on versioning changes</DocsLink
                    >.
                </p>
            </ProseSection>

            <ProseSection id="suspend-versioning" title="Suspend versioning">
                <CodeExample
                    label="Suspend versioning"
                    language="bash"
                    code="php artisan core:s3-versioning suspend --disk=s3" />
                <p>
                    On success, Artisan prints
                    <code>Requested Suspended bucket versioning.</code> The bucket keeps its
                    existing versions. Run <code>enable</code> again to resume versioning. A bucket
                    that has never had versioning enabled needs no suspension.
                </p>
            </ProseSection>

            <ProseSection id="upgrade-from-core-1-6" title="Upgrade from Core 1.6.0">
                <p>
                    Core 1.6.1 removes the <code>status</code>, <code>list</code>,
                    <code>summary</code>, and <code>prune</code> actions, the
                    <code>S3Versioning</code> facade, and the <code>PruneS3Versions</code> job.
                    Before upgrading, remove pruning schedules and dispatches. Let pending pruning
                    jobs finish or remove those jobs from your queue.
                </p>
                <p>
                    Remove <code>edited_days</code> and <code>deleted_days</code> from published
                    Core configuration. Update scripts that call <code>core:s3-versioning</code> to
                    pass <code>enable</code> or <code>suspend</code> and use <code>--disk</code> if
                    needed. Use your storage provider's tools to inspect versions and manage
                    retention.
                </p>
            </ProseSection>
        </div>
    </article>
</template>

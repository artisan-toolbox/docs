<script setup>
import DocsLink from '@/components/docs/DocsLink.vue';
import ProseSection from '@/components/docs/ProseSection.vue';
import { findNavigationItem } from '@/lib/docsNavigation';
defineProps({ navigation: { type: Array, required: true } });
</script>

<template>
    <ProseSection>
        <h2
            id="features"
            class="scroll-mt-28 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
            Features
        </h2>
        <ul>
            <li>
                <p>
                    <DocsLink :href="findNavigationItem(navigation, 'core/conditional-arrays').href"
                        >Sift conditional arrays</DocsLink
                    >: include values conditionally and recursively remove rejected entries from
                    arrays and other iterables.
                </p>
            </li>
            <li>
                <p>
                    <DocsLink :href="findNavigationItem(navigation, 'core/key-value').href"
                        >Build key/value lists</DocsLink
                    >. Convert collection and enum data into structured options.
                </p>
            </li>
            <li>
                <p>
                    <DocsLink :href="findNavigationItem(navigation, 'core/number-formatting').href"
                        >Spell and round numbers</DocsLink
                    >. Spell currency amounts and round decimal values.
                </p>
            </li>
            <li>
                <p>
                    <DocsLink :href="findNavigationItem(navigation, 'core/string-formatting').href"
                        >Format strings</DocsLink
                    >. Apply masks and format personal names.
                </p>
            </li>
            <li>
                <p>
                    <DocsLink :href="findNavigationItem(navigation, 'core/regex').href"
                        >Validate and filter text</DocsLink
                    >. Check common formats and extract characters or hashtags.
                </p>
            </li>
            <li>
                <p>
                    <DocsLink
                        :href="findNavigationItem(navigation, 'core/multi-domain-inertia').href"
                        >Multi-domain Inertia visits</DocsLink
                    >: keep Inertia navigation working when links move between trusted domains or
                    subdomains served by the same Laravel application.
                </p>
            </li>
            <li>
                <p>
                    <DocsLink
                        :href="findNavigationItem(navigation, 'core/translated-attributes').href"
                        >Translated model attributes</DocsLink
                    >: store stable translation keys while exposing localized strings from Eloquent
                    models.
                </p>
            </li>
            <li>
                <p>
                    <DocsLink :href="findNavigationItem(navigation, 'core/brazilian-values').href"
                        >Validate Brazilian documents and phone numbers</DocsLink
                    >
                    with typed values and Laravel rules.
                </p>
            </li>
            <li>
                <p>
                    <DocsLink :href="findNavigationItem(navigation, 'core/s3-versioning').href"
                        >Enable or suspend S3 bucket versioning</DocsLink
                    >
                    from Artisan with a Laravel S3 disk.
                </p>
            </li>
        </ul>
    </ProseSection>
</template>

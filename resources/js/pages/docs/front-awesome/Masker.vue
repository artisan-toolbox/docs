<script setup>
import CodeExample from '@/components/docs/CodeExample.vue';
import DocsLink from '@/components/docs/DocsLink.vue';
import DocsTable from '@/components/docs/DocsTable.vue';
import PackageGuideHeader from '@/components/docs/PackageGuideHeader.vue';
import ProseSection from '@/components/docs/ProseSection.vue';
import DemoFrame from '@/components/demo/DemoFrame.vue';
import MaskerDemo from '@/components/demo/front-awesome/forms/MaskerDemo.vue';
import demoSource from '../../../components/demo/front-awesome/forms/MaskerDemo.vue?raw';
import { findNavigationItem } from '@/lib/docsNavigation';

defineProps({
    page: { type: Object, required: true },
    navigation: { type: Array, required: true },
});

const formatExample = `<script setup>
import { MaskedInput, useMasker } from '@artisan-toolbox/front-awesome';
import { ref } from 'vue';

const masker = useMasker();
const template = masker.templates.brazilian.cep();
const savedPostalCode = masker.format('01310100', template);
const editedPostalCode = ref('');
\x3C/script>

<template>
    <p>Saved postal code <code>{{ savedPostalCode }}</code></p>
    <MaskedInput v-model="editedPostalCode" :mask="template" label="Edit a postal code" />
</template>`;

const globalExample = `<template>
    <p>{{ $masker.format('01310100', $masker.templates.brazilian.cep()) }}</p>
</template>`;

const strictExample = `<script setup>
import { MaskError, useMasker } from '@artisan-toolbox/front-awesome';

const masker = useMasker();
const template = masker.templates.brazilian.cep();
const options = { source: 'formatted', strict: true };
const postalCode = masker.apply('01.310-100', template, options);
// { raw: '01310100', formatted: '01.310-100', complete: true }

let message = '';
try {
    masker.apply('01.31x-100', template, options);
} catch (error) {
    if (!(error instanceof MaskError)) throw error;
    message = error.message;
}
\x3C/script>

<template>
    <p>{{ postalCode.formatted }}</p>
    <p v-if="message" role="alert">{{ message }}</p>
</template>`;

const errorRows = [
    [
        'invalid-mask',
        'The mask definition is invalid.',
        'front-awesome::mask.errors.invalidDefinition',
    ],
    [
        'value-mismatch',
        'The mask discards part of the value.',
        'front-awesome::mask.errors.valueMismatch',
    ],
    [
        'incomplete',
        'The value is partial or fails the template completion check.',
        'front-awesome::mask.errors.incompleteValue',
    ],
];
</script>

<template>
    <article class="flex min-w-0 flex-col gap-10">
        <PackageGuideHeader :page="page" />
        <ProseSection>
            <p>
                Use Masker to format a complete or partial value in Vue. Share a template with
                <DocsLink
                    :href="
                        findNavigationItem(
                            navigation,
                            'front-awesome/web-awesome/components/forms/masked-input',
                        ).href
                    "
                    >MaskedInput</DocsLink
                >
                when the same value can also be edited.
            </p>
            <p>
                Use Front Awesome <code>1.0.0-beta.16</code> or later in an Inertia Vue application.
                Follow the
                <DocsLink :href="findNavigationItem(navigation, 'front-awesome/installation').href"
                    >Front Awesome installation guide</DocsLink
                >. Pass text values as strings to keep leading zeros.
            </p>

            <h2 id="format-a-saved-value">Format a saved value</h2>
            <p>
                Call <code>useMasker()</code> and reuse a template from
                <code>masker.templates</code>. The example displays <code>01.310-100</code>. Type
                <code>01310100</code> in the field to see the same format and store
                <code>01310100</code> in the model.
            </p>
            <CodeExample
                label="Share a postal code template"
                language="vue"
                :code="formatExample" />
            <p>
                For a custom definition, pass the same pattern, array of patterns, resolver, or
                <code>MaskTemplate</code> to both APIs. The
                <DocsLink
                    :href="
                        findNavigationItem(
                            navigation,
                            'front-awesome/web-awesome/components/forms/masked-input',
                        ).href + '#use-a-mask-template'
                    "
                    >mask templates guide</DocsLink
                >
                lists the built-in templates and pattern syntax.
            </p>

            <h2 id="format-from-a-vue-template">Format from a Vue template</h2>
            <p>
                Register the
                <DocsLink :href="findNavigationItem(navigation, 'front-awesome/vue-plugin').href"
                    >Front Awesome Vue plugin</DocsLink
                >
                to use <code>$masker</code> in a template or <code>this.$masker</code> in the
                Options API. The plugin also provides the service at
                <code>$frontAwesome.masker</code>.
            </p>
            <p>
                Outside a Vue application, <code>useMasker()</code> uses English fallback messages.
            </p>
            <CodeExample label="Format in a Vue template" language="vue" :code="globalExample" />

            <h2 id="check-whether-a-value-fits">Check whether a value fits</h2>
            <p>
                Use <code>format()</code> for display text. Use <code>apply()</code> to read the raw
                text, formatted text, and completion status together. Both read raw text by default.
                Pass <code>source: 'formatted'</code> when the input can include mask punctuation
                and affixes. The template's <code>valueMode</code> controls what the field stores.
            </p>
            <p>
                Both methods accept partial input and skip characters that the mask cannot use by
                default. Set <code>strict: true</code> to require a complete value with no discarded
                characters. The mask can add missing separators in either source mode.
            </p>
            <CodeExample label="Check a saved postal code" language="vue" :code="strictExample" />

            <h2 id="show-a-localized-error">Show a localized error</h2>
            <p>
                Read <code>MaskError.code</code> in application logic and display
                <code>MaskError.message</code> to the user. An invalid mask definition raises
                <code>invalid-mask</code> in either mode. If a strict check discards characters and
                the result is incomplete, the error code is <code>value-mismatch</code>.
            </p>
            <DocsTable
                caption="Mask errors"
                :columns="['Code', 'When it occurs', 'Laravel message key']"
                :rows="errorRows" />
            <p>
                Set up
                <DocsLink :href="findNavigationItem(navigation, 'front-awesome/localization').href"
                    >Front Awesome localization</DocsLink
                >
                to use English, Spanish, Brazilian Portuguese, or your application's translation
                overrides. A template can supply its own message for incomplete values. Masker uses
                an English fallback when the catalog has no applicable message.
            </p>

            <h2 id="try-a-shared-template">Try a shared template</h2>
            <DemoFrame
                title="Format and edit a Brazilian postal code"
                :sources="[{ label: 'Vue example', language: 'vue', code: demoSource }]">
                <MaskerDemo />
            </DemoFrame>
        </ProseSection>
    </article>
</template>

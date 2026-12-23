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

const mask = `use Illuminate\\Support\\Str;

Str::applyMask('12ABCa2c123B4', 'SSS AAA 0000'); // 'ABC a2c 1234'
(string) str('12345')->applyMask('000-00'); // '123-45'
Str::applyMask('123', '00000'); // '123'
Str::applyMask('123', '\\0 000'); // '0 123'`;

const name = `use Illuminate\\Support\\Str;

Str::personalName('ANA MARIA DE SOUZA'); // 'Ana Maria de Souza'
(string) str('  JÓSE   DA SILVA  ')->personalName(); // 'Jóse da Silva'
Str::personalName(null); // null`;
</script>

<template>
    <article class="flex min-w-0 flex-col gap-10">
        <PackageGuideHeader :page="page" />
        <div data-document-content class="flex min-w-0 flex-col gap-10">
            <ProseSection>
                <p>
                    Start with a Laravel application running Core <code>1.7.0</code> or later.
                    Follow the
                    <DocsLink :href="findNavigationItem(navigation, 'core/installation').href"
                        >installation guide</DocsLink
                    >. Run the PHP examples in a route or command. Core registers the string macros
                    automatically and preserves methods or macros already registered under those
                    names.
                </p>
            </ProseSection>
            <ProseSection id="apply-a-character-mask" title="Apply a character mask">
                <p>
                    Call <code>Str::applyMask()</code> with an input string and mask. Use
                    <code>0</code> for an ASCII digit, <code>A</code> for a Unicode letter or ASCII
                    digit, and <code>S</code> for a Unicode letter. Other mask characters are
                    literals. Escape a placeholder with a backslash to output it literally.
                </p>
                <CodeExample label="Apply masks to mixed input" language="php" :code="mask" />
                <p>
                    The formatter skips input characters that do not match the next placeholder and
                    stops when input runs out. Incomplete input can produce a partial result. Use a
                    separate validation rule if the entire mask must be filled. Both input and mask
                    must be valid UTF-8.
                </p>
            </ProseSection>
            <ProseSection id="format-a-personal-name" title="Format a personal name">
                <p>
                    Call <code>Str::personalName()</code> to normalize whitespace and capitalize
                    names while preserving lowercase particles such as <code>de</code> and
                    <code>da</code>. The nullable static method returns <code>null</code> for a null
                    input. The fluent method returns a Laravel <code>Stringable</code>.
                </p>
                <CodeExample label="Format names" language="php" :code="name" />
                <p>
                    Use name formatting for display. Preserve a person's original name when exact
                    spelling matters.
                </p>
            </ProseSection>
        </div>
    </article>
</template>

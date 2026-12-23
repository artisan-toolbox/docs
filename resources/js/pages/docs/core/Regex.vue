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

const validate = `use ArtisanToolbox\\Core\\Facades\\Regex;

Regex::isEmail('ada@example.com'); // true
Regex::isHexColor('#336699'); // true
Regex::isIPv4Address('192.0.2.1'); // true
Regex::isIPv6Address('2001:db8::1'); // true
Regex::isIPAddress('192.0.2.256'); // false
Regex::isURL('https://example.com/path?query=1'); // true
Regex::isLikePhpVariableChars('customer_id'); // true
Regex::isSequenceOfUniqueChar('aaaa'); // true`;

const filter = `use ArtisanToolbox\\Core\\Facades\\Regex;

Regex::getHashtags('Olá #arte #café'); // ['#arte', '#café']
Regex::onlyAlpha('A1ã2!'); // 'Aã'
Regex::onlyAlphaNumeric('A1ã2!'); // 'A1ã2'
Regex::onlyNumeric('A1ã2!'); // '12'
Regex::onlyAlpha('A1ã2 B!', allowSpace: true, allowAccents: false); // 'A B'`;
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
                    >. Run the examples in a route or command. Import the <code>Regex</code> facade,
                    or inject <code>ArtisanToolbox\Core\Support\Regex</code> through Laravel's
                    service container.
                </p>
            </ProseSection>
            <ProseSection id="validate-common-formats" title="Validate common formats">
                <p>
                    The validation methods return booleans for the supplied string. Email and IP
                    checks use native PHP filters. Pass <code>uncommon: true</code> to
                    <code>isEmail()</code> to allow Unicode in the local part. URL checks accept
                    HTTP, HTTPS, and FTP URLs with an IP address or a valid ASCII host, including
                    localhost. Multi-label hosts must end in at least two ASCII letters. URLs
                    containing credentials are invalid.
                </p>
                <CodeExample label="Check common formats" language="php" :code="validate" />
                <p>
                    Hex colors accept three or six hexadecimal digits after a hash sign. The PHP
                    variable check accepts identifier characters without the dollar sign. The
                    sequence check requires a nonempty string of repeated copies of a single
                    character.
                </p>
            </ProseSection>
            <ProseSection id="extract-and-filter-characters" title="Extract and filter characters">
                <p>
                    Extract hashtags in their original order, or keep Unicode letters, ASCII digits,
                    or both. Filters accept nullable input and return an empty string for null. Use
                    <code>allowSpace</code> to retain ordinary spaces and
                    <code>allowAccents: false</code> to restrict letters to ASCII. Hashtag
                    extraction and letter filters require valid UTF-8.
                </p>
                <CodeExample
                    label="Extract hashtags and filter characters"
                    language="php"
                    :code="filter" />
            </ProseSection>
        </div>
    </article>
</template>

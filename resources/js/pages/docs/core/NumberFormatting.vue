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

const spell = `use Illuminate\\Support\\Number;

Number::spellCurrency(12.20, 'USD', 'en');
// 'twelve dollars and twenty cents'

Number::spellCurrency(1.25, 'BRL', 'pt_BR');
// 'um real e vinte e cinco centavos'

Number::spellCurrency(1.01, 'EUR', 'es');
// 'un euro y un centavo'`;

const round = `use Illuminate\\Support\\Number;

$result = Number::roundAsMultipleOf('1.025', '0.01', RoundingMode::HalfAwayFromZero);
$result->value; // '1.03'

Number::roundAsMultipleOf('17', '5', RoundingMode::HalfEven)->value; // '15'
Number::roundAsMultipleOf('20', '5', RoundingMode::HalfEven, max: '10')->value; // '10'`;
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
                    >. Run the examples in a route or command. Enable PHP's Intl extension for
                    spelling and BCMath for rounding. Core registers the number macros automatically
                    and preserves methods or macros already registered under those names.
                </p>
            </ProseSection>
            <ProseSection id="spell-currency" title="Spell currency amounts">
                <p>
                    Call <code>Number::spellCurrency()</code> with an amount and an optional
                    currency code and locale. The defaults come from Laravel's
                    <code>Number</code> settings.
                </p>
                <CodeExample
                    label="Spell currency in English, Portuguese, and Spanish"
                    language="php"
                    :code="spell" />
                <p>
                    Core rounds the amount to two decimal places with ties away from zero. It spells
                    cents separately, and prefixes negative amounts with the localized negative
                    number. Core bundles English, Brazilian Portuguese, and Spanish labels for AUD,
                    BRL, CAD, EUR, JPY, and USD. Spanish regional locales such as <code>es_ES</code>
                    also use the Spanish labels. You can customize these labels in Laravel using the
                    <code>core::number</code> translation group. Missing locale labels fall back to
                    English, and unknown currency codes appear as the code itself. This formatter
                    always uses a two-digit fractional unit. Amounts must be finite and convertible
                    to an integer whole amount.
                </p>
            </ProseSection>
            <ProseSection id="round-to-a-multiple" title="Round to a multiple">
                <p>
                    Pass a value, positive step, and PHP <code>RoundingMode</code> to
                    <code>Number::roundAsMultipleOf()</code>. For exact decimal input, pass a
                    decimal string without scientific notation or surrounding whitespace. Integers,
                    finite floats, and <code>BcMath\Number</code> objects are also accepted. The
                    result is a <code>BcMath\Number</code>.
                </p>
                <CodeExample
                    label="Round decimal values to a multiple"
                    language="php"
                    :code="round" />
                <p>
                    Optional <code>min</code> and <code>max</code> bounds clamp the result after
                    rounding. Bounds may produce a result that is outside the step's multiples. A
                    zero or negative step and a minimum greater than the maximum are invalid.
                </p>
            </ProseSection>
        </div>
    </article>
</template>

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

const collection = `collect(['draft' => 'Draft', 'live' => 'Published'])
    ->toKeyValueFromArray()->all();
// [['key' => 'draft', 'value' => 'Draft'], ['key' => 'live', 'value' => 'Published']]

collect(['draft' => 'Draft'])->toKeyValueFromArray('value', 'label')->all();
// [['value' => 'draft', 'label' => 'Draft']]`;

const objects = `collect([
    5 => (object) ['id' => 42, 'name' => 'Ada', 'color' => '#336699'],
])->toKeyValueFromObject('id', 'name', keysToPreserve: ['hex' => 'color'])->all();
// [5 => ['hex' => '#336699', 'key' => 42, 'value' => 'Ada']]`;

const enums = `use ArtisanToolbox\\Core\\Enum\\ArrayableEnum;
use ArtisanToolbox\\Core\\Enum\\HasArrayableEnum;

enum Status: string implements ArrayableEnum
{
    use HasArrayableEnum;

    case Draft = 'draft';
    case Live = 'live';

    public function label(): string
    {
        return match ($this) {
            self::Draft => 'Draft',
            self::Live => 'Published',
        };
    }
}

Status::toEnumArray();
// ['draft' => 'Draft', 'live' => 'Published']

Status::toKeyValue(sortFlags: null, only: ['live'])->all();
// [['key' => 'live', 'value' => 'Published']]

Status::toKeyValue('value', 'label', direction: SORT_DESC)->all();
// [['value' => 'live', 'label' => 'Published'], ['value' => 'draft', 'label' => 'Draft']]`;

const payloads = `use ArtisanToolbox\\Core\\Enum\\ArrayableEnum;
use ArtisanToolbox\\Core\\Enum\\HasArrayableEnum;
use Illuminate\\Contracts\\Support\\Arrayable;

enum Priority: int implements ArrayableEnum, Arrayable
{
    use HasArrayableEnum;

    case High = 2;
    case Low = 1;

    public function toArray(): array
    {
        return ['id' => $this->value, 'label' => $this->name];
    }
}

Priority::toEnumArrayable(sortKey: 'id', sortFlags: SORT_NUMERIC);
// [['id' => 1, 'label' => 'Low'], ['id' => 2, 'label' => 'High']]`;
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
                    >
                    for setup. Run the PHP examples in a route or command. Enable PHP's Intl
                    extension for locale-aware sorting. Core registers the collection macros
                    automatically and preserves methods or macros already registered under those
                    names.
                </p>
            </ProseSection>
            <ProseSection id="convert-a-collection" title="Convert a collection">
                <p>
                    Turn collection entries into a list of rows with <code>key</code> and
                    <code>value</code> fields. Choose different field names for a consumer that
                    expects another shape.
                </p>
                <CodeExample label="Convert collection entries" language="php" :code="collection" />
                <p>
                    Core reindexes the result from zero and keeps the source collection unchanged.
                </p>
            </ProseSection>
            <ProseSection id="project-object-properties" title="Project object properties">
                <p>
                    Pass the property that provides the key and the property that provides the
                    value. Use <code>keysToPreserve</code> to copy extra properties. An associative
                    entry aliases the source property to a different output name. Laravel dot paths
                    are supported, and missing properties produce null values.
                </p>
                <CodeExample label="Project object properties" language="php" :code="objects" />
                <p>
                    This macro preserves the source collection's outer keys. The key and value field
                    names must be distinct and take precedence over preserved properties of the same
                    name.
                </p>
            </ProseSection>
            <ProseSection id="build-options-from-enums" title="Build options from backed enums">
                <p>
                    Implement <code>ArrayableEnum</code> and use <code>HasArrayableEnum</code> on a
                    string-backed or integer-backed enum. Override <code>label()</code> for display
                    text. The default label is the case's backing value converted to a string.
                </p>
                <CodeExample
                    label="Build options from a status enum"
                    language="php"
                    :code="enums" />
                <p>
                    <code>toEnumArray()</code> returns a map indexed by backing value and uses
                    declaration order by default. <code>toKeyValue()</code> returns a collection of
                    rows with the actual backing value as the key. It sorts by label by default.
                    Pass <code>sortFlags: null</code> to keep declaration order, or
                    <code>direction: SORT_DESC</code> to reverse sorting. Use <code>only</code> and
                    <code>except</code> to filter by backing value. Empty filter arrays leave the
                    selection unchanged.
                </p>
                <p>
                    Sorting supports <code>SORT_REGULAR</code>, <code>SORT_NUMERIC</code>,
                    <code>SORT_STRING</code>, <code>SORT_LOCALE_STRING</code>,
                    <code>SORT_NATURAL</code>, and the case-insensitive string and natural variants.
                    String comparisons use the application locale through Intl. Numeric sorting
                    works without Intl.
                </p>
            </ProseSection>
            <ProseSection id="build-custom-enum-payloads" title="Build custom enum payloads">
                <p>
                    Implement Laravel's <code>Arrayable</code> contract as well when every case
                    provides a custom array. <code>toEnumArrayable()</code> returns a reindexed list
                    of those arrays. It sorts by the <code>label</code> field by default. Specify
                    another field with <code>sortKey</code>, or disable sorting with
                    <code>sortFlags: null</code>.
                </p>
                <CodeExample
                    label="Build custom priority payloads"
                    language="php"
                    :code="payloads" />
                <p>
                    Each payload must include a scalar or null value at the sort field when sorting
                    is enabled.
                </p>
            </ProseSection>
        </div>
    </article>
</template>

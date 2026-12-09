<script setup>
import PackageGuideHeader from '@/components/docs/PackageGuideHeader.vue';
import ProseSection from '@/components/docs/ProseSection.vue';
import DocsLink from '@/components/docs/DocsLink.vue';
import CodeExample from '@/components/docs/CodeExample.vue';
import { findNavigationItem } from '@/lib/docsNavigation';

defineProps({
    page: { type: Object, required: true },
    navigation: { type: Array, required: true },
});

const types = `use ArtisanToolbox\\Filoquent\\Asset;
use ArtisanToolbox\\Filoquent\\Assets;

/**
 * @property-read Assets<'original'|'preview', object{original: Asset|null, preview: Asset|null}>|null $attachment
 */`;
const backfill = `use App\\Files\\JpegPreview;
use App\\Models\\Document;
use ArtisanToolbox\\Filoquent\\Casts\\AsFile;

$source = storage_path('app/filoquent-backfill.jpg');
imagejpeg(imagecreatetruecolor(640, 480), $source, 90);

$document = new Document;
$document->mergeCasts(['attachment' => AsFile::class]);
$document->attachment = $source;
$document->save();
unlink($source);

$document->refresh();
$originalPath = $document->attachment->get('original')->path;

$document->mergeCasts([
    'attachment' => AsFile::using(middleware: JpegPreview::class),
]);
$middleware = new JpegPreview;
app()->instance(JpegPreview::class, $middleware);

try {
    $assets = $document->attachment->regenerateMissing(['preview']);
    dump($assets->get('original')->path === $originalPath);
    dump($document->fresh()->attachment->get('preview')->exists());
} finally {
    $middleware->release();
    app()->forgetInstance(JpegPreview::class);
}`;
const fallback = `use ArtisanToolbox\\Filoquent\\Attributes\\RegenerateMissing;

#[RegenerateMissing(source: 'original')]`;
const readFallback = `$preview = $document->attachment->get('preview');
dump($preview?->exists());
dump($document->fresh()->attachment->get('preview')->exists());`;
</script>

<template>
    <article class="flex min-w-0 flex-col gap-10">
        <PackageGuideHeader :page="page" />
        <div data-document-content class="flex min-w-0 flex-col gap-10">
            <ProseSection id="prerequisites" title="Use assets from a saved model">
                <p>
                    Start with the <code>Document</code> model and the
                    <code>JpegPreview</code> class from
                    <DocsLink
                        :href="
                            findNavigationItem(navigation, 'filoquent/middleware').href +
                            '#variants'
                        "
                        >the JPEG middleware example</DocsLink
                    >. An <code>Assets</code> value maps variant keys to individual
                    <code>Asset</code> values.
                </p>
            </ProseSection>
            <ProseSection id="types" title="Give variant names to the IDE">
                <p>
                    Put this PHPDoc on the model. The first generic argument constrains keys for
                    <code>get()</code> and <code>regenerateMissing()</code>. The second describes
                    magic properties such as <code>preview</code>.
                </p>
                <CodeExample
                    label="Type the original and preview variants"
                    language="php"
                    :code="types" />
                <p>
                    Use <code>get('preview')</code> or <code>-&gt;preview</code> to read a variant.
                    If the IDE rejects assignment to a documented read-only property, use
                    <code>setAttribute()</code> to set the upload.
                </p>
            </ProseSection>
            <ProseSection id="backfill" title="Add a preview to an existing upload">
                <p>
                    The example saves an original-only JPEG, reloads the owner, and adds the preview
                    using the stored original as input. In an application, configure
                    <code>JpegPreview</code> on the model's cast before running a backfill.
                </p>
                <CodeExample
                    label="Backfill a JPEG preview without replacing the original"
                    language="php"
                    :code="backfill" />
                <p>
                    The dumps show <code>true</code> twice. <code>regenerateMissing()</code> saves
                    the requested new variant immediately and keeps the original path. Repeating it
                    for the same key leaves the existing preview in place.
                </p>
                <p>
                    Regeneration writes to the disk recorded for the upload. With the
                    <DocsLink
                        :href="
                            findNavigationItem(navigation, 'filoquent/configuration').href +
                            '#field-storage'
                        "
                        >field storage options preview</DocsLink
                    >, it reuses the visibility and S3 headers explicitly saved with the original
                    upload. For options the original upload did not record, including older uploads,
                    the saved disk supplies its current defaults.
                </p>
            </ProseSection>
            <ProseSection id="fallback" title="Opt in to generation when reading a missing key">
                <p>
                    Add <code>#[RegenerateMissing]</code> to the concrete middleware class to
                    generate a missing key when <code>get()</code> or magic property access requests
                    it. The read can write to storage and update the model. Use a read-only check
                    such as <code>isset($assets-&gt;preview)</code> to inspect presence without
                    generating it.
                </p>
                <CodeExample
                    label="Select the source for on-demand generation"
                    language="php"
                    :code="fallback" />
                <p>
                    To try it, add the attribute to <code>JpegPreview</code>. Replace the body of
                    the backfill example's <code>try</code> block with the following. Both dumps
                    show <code>true</code>.
                </p>
                <CodeExample
                    label="Generate and persist a preview on read"
                    language="php"
                    :code="readFallback" />
            </ProseSection>
            <ProseSection id="limits" title="Use a retained source">
                <p>
                    By default, Filoquent reads <code>original</code> or the default asset. Pass
                    <code>source: 'master'</code> when your middleware can use a different retained
                    key. Save or discard pending model changes before regeneration. Reload the model
                    after a rollback.
                </p>
                <p>
                    Regeneration fills keys missing from the metadata. Use the
                    <DocsLink :href="findNavigationItem(navigation, 'filoquent/health').href"
                        >health check</DocsLink
                    >
                    when a key exists but its bytes are missing from storage.
                </p>
            </ProseSection>
        </div>
    </article>
</template>

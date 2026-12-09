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

const upload = `use App\\Models\\Document;

$validated = request()->validate([
    'attachment' => ['required', 'file', 'max:10240'],
]);

$document = new Document;
$document->attachment = $validated['attachment'];
$document->save();`;
const stream = `use App\\Models\\Document;

$stream = fopen('php://temp', 'w+b');
if ($stream === false) {
    throw new RuntimeException('Could not open the upload stream.');
}

try {
    fwrite($stream, 'Hello from a stream');

    $document = new Document;
    $document->attachment = $stream;
    $document->save();
} finally {
    fclose($stream);
}`;
const read = `$asset = $document->attachment?->default();

if ($asset?->exists()) {
    dump($asset->filesystem, $asset->path);

    $stream = $asset->readStream();
    try {
        dump(stream_get_contents($stream));
    } finally {
        fclose($stream);
    }
}`;
const temporary = `$asset = $document->attachment?->default();

if ($asset !== null) {
    $url = $asset->temporaryUrl(now()->addMinutes(5), [
        'ResponseCacheControl' => 'private, no-store',
        'ResponseContentDisposition' => 'attachment; filename="report.pdf"',
    ]);

    dump($url);
}`;
const clear = `$document->attachment = null;
$document->save();

dump($document->fresh()->attachment); // null`;
</script>

<template>
    <article class="flex min-w-0 flex-col gap-10">
        <PackageGuideHeader :page="page" />
        <div data-document-content class="flex min-w-0 flex-col gap-10">
            <ProseSection id="assign" title="Assign a file">
                <p>
                    Use the <code>Document</code> model from the
                    <DocsLink
                        :href="
                            findNavigationItem(navigation, 'filoquent/installation').href +
                            '#first-file'
                        "
                        >first-file example</DocsLink
                    >. In an HTTP action, validate the incoming file before assigning it.
                </p>
                <CodeExample label="Save a validated HTTP upload" language="php" :code="upload" />
                <p>
                    You can also assign a readable absolute local path, a stream, or a stored
                    <code>Asset</code> as the source of a new upload. Close any stream you open.
                    Filoquent snapshots the input during assignment.
                </p>
                <CodeExample label="Save bytes from a stream" language="php" :code="stream" />
                <p>
                    The last assignment wins. <code>save()</code> runs the upload middleware and
                    writes the files before it stores the JSON. A failed write interrupts the save.
                </p>
                <p>
                    To choose a disk, visibility, or S3 headers for one field, see the
                    <DocsLink
                        :href="
                            findNavigationItem(navigation, 'filoquent/configuration').href +
                            '#field-storage'
                        "
                        >field storage options preview</DocsLink
                    >.
                </p>
            </ProseSection>
            <ProseSection id="read" title="Read the saved file">
                <p>
                    A populated attribute returns <code>Assets</code>. An empty attribute returns
                    <code>null</code>. Use <code>default()</code> for the selected file or
                    <code>get('original')</code> for a named file.
                </p>
                <CodeExample
                    label="Read metadata and open the asset stream"
                    language="php"
                    :code="read" />
                <p>
                    <code>url()</code> and <code>temporaryUrl()</code> use the disk recorded with
                    the asset. <code>toArray()</code> returns the public metadata for every variant.
                </p>
            </ProseSection>
            <ProseSection id="temporary-urls" title="Create a temporary download URL">
                <p>
                    Authorize access to the saved document before you create a temporary URL. The
                    disk must support signing URLs. If the attachment is on a native Laravel S3
                    disk, pass <code>ResponseCacheControl</code> and
                    <code>ResponseContentDisposition</code> as the second argument to
                    <code>Asset::temporaryUrl()</code> to override the object's response headers for
                    this URL.
                </p>
                <CodeExample
                    label="Sign an S3 download URL for a saved attachment"
                    language="php"
                    :code="temporary" />
                <p>
                    The link expires after five minutes. When S3 serves the download, it sends
                    <code>private, no-store</code> and suggests <code>report.pdf</code> as the
                    filename. S3 retains the object's saved metadata for other requests.
                </p>
            </ProseSection>
            <ProseSection id="clear" title="Replace or clear a field">
                <p>
                    Assign a fresh source and save to replace the set. Assign <code>null</code> and
                    save to clear it. Replaced files stay in storage until quarantine and pruning
                    complete. Soft-deleted models keep their files.
                </p>
                <CodeExample label="Clear the attachment reference" language="php" :code="clear" />
            </ProseSection>
            <ProseSection id="middleware" title="Transform a file on save">
                <p>
                    <DocsLink :href="findNavigationItem(navigation, 'filoquent/middleware').href"
                        >Create upload middleware</DocsLink
                    >
                    to name files, convert them, or store several variants together. To add a new
                    variant to an existing upload,
                    <DocsLink
                        :href="
                            findNavigationItem(navigation, 'filoquent/assets').href + '#backfill'
                        "
                        >regenerate the missing variant</DocsLink
                    >.
                </p>
            </ProseSection>
            <ProseSection id="native-attributes" title="Declare the field on the model class">
                <p>
                    <code>#[File('attachment')]</code> is a class-level alternative to the cast.
                    Keep <code>HasFiloquent</code> in both cases. See the
                    <DocsLink
                        :href="
                            findNavigationItem(navigation, 'filoquent/configuration').href +
                            '#native-attributes'
                        "
                        >attribute options</DocsLink
                    >.
                </p>
            </ProseSection>
        </div>
    </article>
</template>

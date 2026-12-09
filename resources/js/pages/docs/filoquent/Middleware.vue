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

const generate = `php artisan filoquent:make-middleware NamedDocument`;
const namedClass = `<?php

namespace App\\Files;

use ArtisanToolbox\\Filoquent\\Middleware;
use ArtisanToolbox\\Filoquent\\PendingAsset;
use ArtisanToolbox\\Filoquent\\Upload;

final class NamedDocument extends Middleware
{
    public function handle(Upload $file): PendingAsset
    {
        return $file->asset(name: 'document');
    }
}`;
const register = `use App\\Files\\NamedDocument;

// In Document::casts().
return [
    'attachment' => AsFile::using(middleware: NamedDocument::class),
];`;
const inspect = `dump(basename($document->fresh()->attachment->default()->path)); // document.txt`;
const resizeClass = `<?php

namespace App\\Files;

use ArtisanToolbox\\Filoquent\\Middleware;
use ArtisanToolbox\\Filoquent\\PendingAsset;
use ArtisanToolbox\\Filoquent\\Upload;
use RuntimeException;

final class JpegPreview extends Middleware
{
    /** @var list<resource> */
    private array $outputs = [];

    /** @return list<PendingAsset> */
    public function handle(Upload $file): array
    {
        $image = imagecreatefromjpeg($file->path);
        if ($image === false) {
            throw new RuntimeException('The upload must be a readable JPEG.');
        }

        $preview = imagescale($image, min(320, imagesx($image)));
        $output = tmpfile();
        if ($output === false) {
            throw new RuntimeException('Could not open a temporary preview file.');
        }

        $this->outputs[] = $output;
        if ($preview === false || ! imagejpeg($preview, $output, 85) || ! fflush($output)) {
            throw new RuntimeException('Could not encode the JPEG preview.');
        }

        return [
            $file->asset(),
            PendingAsset::fromPath(
                stream_get_meta_data($output)['uri'],
                key: 'preview',
                name: 'preview',
                extension: 'jpg',
                default: false,
            ),
        ];
    }

    public function release(): void
    {
        foreach ($this->outputs as $output) {
            fclose($output);
        }

        $this->outputs = [];
    }
}`;
const resizeRun = `use App\\Files\\JpegPreview;
use App\\Models\\Document;
use ArtisanToolbox\\Filoquent\\Casts\\AsFile;

$source = storage_path('app/filoquent-sample.jpg');
imagejpeg(imagecreatetruecolor(640, 480), $source, 90);

$middleware = new JpegPreview;
app()->instance(JpegPreview::class, $middleware);

try {
    $document = new Document;
    $document->mergeCasts([
        'attachment' => AsFile::using(middleware: JpegPreview::class),
    ]);
    $document->attachment = $source;
    $document->save();

    $assets = $document->fresh()->attachment;
    $preview = $assets->get('preview');
    $stream = $preview->readStream();
    try {
        $image = imagecreatefromstring(stream_get_contents($stream));
        dump($assets->default()->path === $assets->get('original')->path);
        dump(imagesx($image), imagesy($image));
    } finally {
        fclose($stream);
    }
} finally {
    $middleware->release();
    app()->forgetInstance(JpegPreview::class);
    unlink($source);
}`;
const attribute = `use App\\Files\\NamedDocument;
use ArtisanToolbox\\Filoquent\\Attributes\\File;

#[File('attachment', middleware: NamedDocument::class)]`;
</script>

<template>
    <article class="flex min-w-0 flex-col gap-10">
        <PackageGuideHeader :page="page" />
        <div data-document-content class="flex min-w-0 flex-col gap-10">
            <ProseSection id="prerequisites" title="Prepare a file field">
                <p>
                    Complete the
                    <DocsLink
                        :href="
                            findNavigationItem(navigation, 'filoquent/installation').href +
                            '#first-file'
                        "
                        >first-file example</DocsLink
                    >. The examples use the <code>Document::attachment</code> field and one writable
                    Laravel disk. The image example also needs PHP's GD extension with JPEG support.
                </p>
            </ProseSection>
            <ProseSection id="generate" title="Generate a middleware class">
                <p>
                    From the application root, run the generator. It creates
                    <code>app/Files/NamedDocument.php</code>.
                </p>
                <CodeExample label="Generate upload middleware" :code="generate" />
            </ProseSection>
            <ProseSection id="rename" title="Save one file with a custom name">
                <p>
                    Replace the generated class with the following code.
                    <code>Upload::asset()</code> wraps the input bytes with an asset key, filename
                    stem, extension, and default flag.
                </p>
                <CodeExample
                    label="Keep the original bytes and choose a filename"
                    language="php"
                    :code="namedClass" />
            </ProseSection>
            <ProseSection id="register" title="Attach the middleware to the cast">
                <p>
                    Import the class and update the cast on <code>Document</code>. Laravel resolves
                    the middleware through its container.
                </p>
                <CodeExample
                    label="Register NamedDocument on the attachment cast"
                    language="php"
                    :code="register" />
            </ProseSection>
            <ProseSection id="verify" title="Verify the stored filename">
                <p>
                    Open Tinker from the application root and repeat the first-file upload. The
                    filename is <code>document.txt</code>. Its contents are
                    <code>Hello Filoquent</code>, and the asset key is <code>original</code>.
                </p>
                <CodeExample label="Inspect the default asset" language="php" :code="inspect" />
            </ProseSection>
            <ProseSection id="variants" title="Keep a JPEG original and create a smaller preview">
                <p>
                    Create <code>app/Files/JpegPreview.php</code>. The handler retains the original
                    bytes and encodes a second JPEG at up to 320 pixels wide. The original stays the
                    default. Validate the image type and acceptable dimensions before assigning an
                    HTTP upload.
                </p>
                <CodeExample
                    label="Create a JPEG preview with GD"
                    language="php"
                    :code="resizeClass" />
                <p>
                    In Tinker, run the following example. It creates its own 640 × 480 source image
                    and configures the preview middleware for this save. The result is
                    <code>true</code>, <code>320</code>, and <code>240</code>.
                </p>
                <CodeExample
                    label="Save and verify the actual preview dimensions"
                    language="php"
                    :code="resizeRun" />
                <p>
                    Return one <code>PendingAsset</code> or a non-empty list. Give each output a
                    unique key and filename, with exactly one default. Keys start with an ASCII
                    letter and can also contain digits, hyphens, and underscores. Filename
                    uniqueness ignores letter case.
                </p>
            </ProseSection>
            <ProseSection id="generated-files" title="Keep generated files open through the save">
                <p>
                    <code>Upload</code> exposes the local snapshot's <code>path</code>,
                    <code>name</code>, <code>extension</code>, <code>mime</code>, and
                    <code>size</code>. Return the actual converted file with
                    <code>PendingAsset::fromPath()</code>. Supplying an extension sets the suffix.
                    The processor produces the new bytes.
                </p>
                <p>
                    Filoquent opens generated paths after <code>handle()</code> returns. The example
                    binds one middleware instance and holds its temporary resources until
                    <code>save()</code> finishes or throws. Use the same lifetime when regenerating
                    variants. Keep handlers repeatable because a retry can run them again.
                </p>
            </ProseSection>
            <ProseSection
                id="native-attributes"
                title="Register middleware with a native attribute">
                <p>
                    With <code>HasFiloquent</code>, you can also declare the middleware at class
                    level.
                </p>
                <CodeExample
                    label="Configure NamedDocument with a native PHP attribute"
                    language="php"
                    :code="attribute" />
                <p>
                    <DocsLink
                        :href="
                            findNavigationItem(navigation, 'filoquent/assets').href + '#backfill'
                        "
                        >Generate a new variant for an existing record</DocsLink
                    >
                </p>
            </ProseSection>
        </div>
    </article>
</template>

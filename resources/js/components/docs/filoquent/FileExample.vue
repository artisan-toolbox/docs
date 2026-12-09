<script setup>
import CodeExample from '@/components/docs/CodeExample.vue';
import ProseSection from '@/components/docs/ProseSection.vue';

const scaffold = 'php artisan make:model Document -m';
const migration = `Schema::create('documents', function (Blueprint $table) {
    $table->id();
    $table->filoquent('attachment')->nullable();
    $table->timestamps();
});`;
const model = `<?php

namespace App\\Models;

use ArtisanToolbox\\Filoquent\\Assets;
use ArtisanToolbox\\Filoquent\\Casts\\AsFile;
use ArtisanToolbox\\Filoquent\\Concerns\\HasFiloquent;
use Illuminate\\Database\\Eloquent\\Model;

/**
 * @property-read Assets|null $attachment
 */
class Document extends Model
{
    use HasFiloquent;

    protected function casts(): array
    {
        return ['attachment' => AsFile::class];
    }
}`;
const example = `use App\\Models\\Document;
use Illuminate\\Support\\Facades\\Storage;

$source = storage_path('app/filoquent-example.txt');
file_put_contents($source, 'Hello Filoquent');

$document = new Document;
$document->attachment = $source;
$document->save();

$asset = $document->fresh()->attachment->default();
dump($asset->exists());
dump(Storage::disk($asset->filesystem)->get($asset->path));`;
</script>

<template>
    <ProseSection id="first-file" title="Save your first file">
        <p>From the application root, generate a model and migration.</p>
        <CodeExample label="Create the example model" :code="scaffold" />
        <p>
            Use this table definition in the generated migration's <code>up()</code> method. Keep
            the generated imports and <code>down()</code> method.
        </p>
        <CodeExample
            label="Create the file column and its upload UUID index"
            language="php"
            :code="migration" />
        <p>
            On MySQL, PostgreSQL, and SQLite, <code>filoquent()</code> creates both the JSON column
            and the upload UUID index. The database updates this index whenever the column changes.
        </p>
        <p>Replace <code>app/Models/Document.php</code> with this model.</p>
        <CodeExample label="Declare the file cast" language="php" :code="model" />
        <p>
            Run <code>php artisan migrate</code>. Open <code>php artisan tinker</code> and run this
            example.
        </p>
        <CodeExample label="Save and read a file" language="php" :code="example" />
        <p>
            The dumps show <code>true</code> and <code>Hello Filoquent</code>. The model holds the
            asset's metadata. The configured disk holds its bytes.
        </p>
        <p>
            If your IDE flags assignment to an <code>@property-read</code> attribute, use
            <code>$document-&gt;setAttribute('attachment', $source)</code> before
            <code>save()</code>.
        </p>
    </ProseSection>
</template>

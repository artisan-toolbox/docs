<script setup>
import PackageGuideHeader from '@/components/docs/PackageGuideHeader.vue';
import ProseSection from '@/components/docs/ProseSection.vue';
import CodeExample from '@/components/docs/CodeExample.vue';

defineProps({
    page: { type: Object, required: true },
    navigation: { type: Array, required: true },
});

const checks = `composer install
composer test`;
const database = `export FILOQUENT_TEST_DATABASE_DRIVER=pgsql
export FILOQUENT_TEST_PGSQL_HOST=127.0.0.1
export FILOQUENT_TEST_PGSQL_PORT=5432
export FILOQUENT_TEST_PGSQL_DATABASE=filoquent_test
export FILOQUENT_TEST_PGSQL_USERNAME=filoquent
export FILOQUENT_TEST_PGSQL_PASSWORD=filoquent_test

php vendor/bin/pest --parallel --processes=2`;
</script>

<template>
    <article class="flex min-w-0 flex-col gap-10">
        <PackageGuideHeader :page="page" />
        <div data-document-content class="flex min-w-0 flex-col gap-10">
            <ProseSection id="checks" title="Run package checks">
                <p>
                    Start from a checkout of the Filoquent package with PHP 8.5 or 8.6 and Composer.
                    Run these commands from the package root.
                </p>
                <CodeExample
                    label="Install contributors' dependencies and run the suite"
                    :code="checks" />
                <p>
                    <code>composer test</code> runs PHPStan, Pint, Pest, Rector, and the
                    type-coverage check. During a change, run the feature test that exercises the
                    API you edited.
                </p>
            </ProseSection>
            <ProseSection id="database-checks" title="Test the database engines">
                <p>
                    SQLite is the default. GitHub Actions runs MySQL 8.4 and PostgreSQL 18 in one
                    matrix. The suite checks that each engine uses the UUID index for batched
                    ownership lookups.
                </p>
                <p>
                    To run the same native checks locally, use a disposable service with a base
                    database starting with <code>filoquent_</code>. The test runner creates and
                    drops databases for its own workers.
                </p>
                <CodeExample
                    label="Run the PostgreSQL suite against a disposable instance"
                    :code="database" />
                <p>
                    Use the <code>FILOQUENT_TEST_MYSQL_*</code> settings with
                    <code>FILOQUENT_TEST_DATABASE_DRIVER=mysql</code> for MySQL.
                </p>
            </ProseSection>
            <ProseSection id="refactoring" title="Check automated refactoring">
                <p>
                    Run <code>composer refactor:check</code> to review Rector results without
                    writing files.
                </p>
            </ProseSection>
            <ProseSection id="journal-checks" title="Verify quarantine and asset health">
                <p>
                    Use disposable storage and database fixtures. Verify the daily streak, a missed
                    day, restored references, soft deletes, and the final identity check. Exercise
                    missing-file acknowledgements and the production dashboard gate. Check the
                    filtered totals, independent page cursors, and temporary links for verified
                    quarantine objects and restored files.
                </p>
            </ProseSection>
            <ProseSection id="workbench" title="Use the Laravel workbench">
                <p>
                    Run <code>composer serve</code> from the package root to build and serve its
                    Testbench application.
                </p>
            </ProseSection>
            <ProseSection id="identity" title="Maintain release metadata">
                <p>
                    <code>ArtisanToolbox\Filoquent\Filoquent::VERSION</code> owns the package
                    version. Update the changelog and run
                    <code>php vendor/bin/maintainer readme:update --no-interaction</code> when
                    release metadata changes.
                </p>
            </ProseSection>
            <ProseSection id="skills" title="Check consumer skill guidance">
                <p>
                    The optional Boost skill lives in
                    <code>resources/boost/skills/filoquent-development/SKILL.md</code>. Keep it
                    aligned with the public commands and examples. Run
                    <code>node .ai/sync.mjs --check</code> to check the package's contributor
                    standards.
                </p>
            </ProseSection>
        </div>
    </article>
</template>

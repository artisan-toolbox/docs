<script setup>
import ProseSection from '@/components/docs/ProseSection.vue';
</script>

<template>
    <div class="contents">
        <ProseSection id="ai-context-limits" title="AI context limits">
            <p>
                Starting with 1.14.5, Maintainer groups small files and processes all eligible diff
                fragments. Each fragment is at most 24,000 bytes. Generated output, dependencies,
                coverage, lockfiles, and minified assets are omitted. In 1.14.4, analysis stops
                after 16 fragments and warns you if changes remain.
            </p>
            <p>
                In Maintainer 1.14.0 and later, the release recommendation and diff summary show the
                current fragment, total, number left after the current request, provider, and model.
                Interactive terminals with animation support show a spinner while the request runs.
                Other runs report each fragment in plain text.
            </p>
            <p>
                Maintainer 1.14.5 keeps the full commit list and reports progress as it generates
                changelog entries in batches of up to eight commits. It retries transient provider
                errors once. It splits a batch of two or more commits when the provider reports a
                context or output limit or the request times out again. GitHub release notes
                highlight changes from a short excerpt of the validated changelog.
            </p>
        </ProseSection>
        <ProseSection id="failure-and-rollback" title="Failure and rollback">
            <p>
                During preparation, a failure restores the captured starting <code>HEAD</code> and
                removes untracked release files. On platforms with <code>pcntl</code>,
                <code>SIGTERM</code> performs the same rollback and exits with status
                <code>143</code>.
            </p>
            <p>
                In Maintainer 1.14.5 and later, if an AI request stops preparation, run
                <code>php vendor/bin/maintainer release:create</code> again from the same project.
                Maintainer reuses completed diff summaries, changelog batches, and notes from the
                local Git directory when the request inputs, provider, and model match. Review the
                release through the usual prompts. Maintainer clears the saved AI results after it
                records a prepared release or publishes directly.
            </p>
            <p>
                For a release that requires GitHub Actions, Maintainer keeps the prepared commit and
                reviewed notes once it records them. Run
                <code>php vendor/bin/maintainer release:create --resume</code> from that commit if
                the push, workflow wait, or publication fails.
            </p>
            <p>
                After a successful push, Maintainer does not attempt local rollback because local
                changes cannot safely undo remote state.
            </p>
        </ProseSection>
    </div>
</template>

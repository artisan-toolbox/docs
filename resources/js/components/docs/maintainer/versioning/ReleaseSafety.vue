<script setup>
import ProseSection from '@/components/docs/ProseSection.vue';
</script>

<template>
    <div class="contents">
        <ProseSection id="ai-context-limits" title="AI context limits">
            <p>
                Maintainer sends diff fragments of at most 24,000 bytes. Through version 1.14.4,
                analysis stops after 16 fragments and warns you if changes remain. The unreleased
                preview groups small files and processes all eligible fragments. Generated output,
                dependencies, coverage, lockfiles, and minified assets are omitted.
            </p>
            <p>
                In Maintainer 1.14.0 and later, the release recommendation and diff summary show the
                current fragment, total, number left after the current request, provider, and model.
                Interactive terminals with animation support show a spinner while the request runs.
                Other runs report each fragment in plain text.
            </p>
            <p>
                The unreleased preview sends the changelog commit inventory in batches and reports
                progress for each batch. It retries transient provider errors once. It splits a
                batch when the provider reports a context or output limit or the request times out
                again. GitHub release notes use highlights from a bounded changelog excerpt.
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
                In the unreleased preview, if an AI request stops preparation, run
                <code>php vendor/bin/maintainer release:create</code> again from the same project.
                Maintainer reads completed diff summaries, changelog batches, and notes from the
                local Git directory when the request inputs, provider, and model match. Review the
                resulting release through the usual prompts.
            </p>
            <p>
                For a release that requires GitHub Actions, Maintainer keeps the prepared commit and
                reviewed notes once it records them. Resume from that commit if the push, workflow
                wait, or publication fails.
            </p>
            <p>
                After a successful push, Maintainer does not attempt local rollback because local
                changes cannot safely undo remote state.
            </p>
        </ProseSection>
    </div>
</template>

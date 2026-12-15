<script setup>
import CodeExample from '@/components/docs/CodeExample.vue';
import ProseSection from '@/components/docs/ProseSection.vue';

const requiredWorkflows = String.raw`<?php

return [
    'release' => [
        'workflow' => ['tests.yml', 'coverage.yml'],
        'workflow_timeout_seconds' => 1800,
    ],
];`;

const automaticPackageVersion = String.raw`{
  "maintainer": {
    "syncVersion": true
  }
}`;
</script>

<template>
    <div class="contents">
        <ProseSection id="release-workflow" title="Release workflow">
            <p>After version selection, Maintainer:</p>
            <ol class="flex list-decimal flex-col gap-3 pl-5">
                <li>
                    writes the selected version to the PHP version constant and can sync the root
                    <code>package.json</code> and tracked <code>package-lock.json</code>;
                </li>
                <li>runs the optional before-versioning callback;</li>
                <li>builds context from commits and the diff since the baseline;</li>
                <li>generates release notes and validated changelog entries;</li>
                <li>updates the managed README header;</li>
                <li>
                    runs every configured <code>quality.fix</code> command non-interactively,
                    including <code>vp check --fix</code> when available;
                </li>
                <li>
                    offers to run the configured <code>quality.test</code> checks with
                    <code>quality:check</code>;
                </li>
                <li>stages the generated and automatically formatted files;</li>
                <li>optionally opens an HTML review of the proposal;</li>
                <li>creates <code>chore(release): prepare VERSION</code>;</li>
                <li>saves the prepared commit, tag, title, and notes for recovery;</li>
                <li>pushes the release branch to <code>origin</code>;</li>
                <li>waits for any required GitHub Actions workflows on the release commit;</li>
                <li>pushes the tag after any required workflows pass;</li>
                <li>publishes with <code>gh release create</code>.</li>
            </ol>
            <p>
                Starting with Maintainer 1.15.0, if <code>release.workflow</code> is
                <code>null</code> or missing, Maintainer pushes the tag at the prepared commit
                immediately after the branch push. The branch goes to <code>origin</code>. The tag
                and release go to the repository resolved by GitHub CLI, which Maintainer saves with
                the prepared release.
            </p>
            <p>
                After publication, Maintainer runs the optional after-versioning callback. Alpha and
                beta versions use GitHub's prerelease flag. Maintainer creates a changelog if needed
                and prepends new releases with entries grouped by Conventional Commit type.
            </p>
            <p>
                In Maintainer 1.14.0 and later, a successful interactive publication offers to
                deploy the published tag if the project root contains <code>deploy.php</code>,
                <code>deploy.maml</code>, <code>deploy.yaml</code>, or <code>deploy.yml</code>. The
                default answer is no. If you accept, Maintainer opens <code>deploy</code> with the
                detected recipe and exact release tag. If deployment fails, the command reports the
                deployment failure and the GitHub release remains published.
            </p>
            <p>
                Set <code>release.workflow</code> in <code>config/maintainer.php</code> to a
                workflow filename such as <code>tests.yml</code>. The workflow must run on pushes to
                the release branch. Set a single fetch URL and push URL for <code>origin</code>
                that point to the same GitHub repository. Maintainer waits for success on the exact
                prepared commit before pushing its tag.
            </p>
            <p>
                Maintainer 1.14.0 accepts a list of required workflows. If coverage runs in its own
                workflow, add both filenames to your existing configuration. For example, use this
                <code>release</code> section when <code>tests.yml</code> and
                <code>coverage.yml</code> both run on pushes to your release branch.
            </p>
            <CodeExample
                label="Require tests and coverage before publishing"
                language="php"
                :code="requiredWorkflows" />
            <p>
                Run <code>php vendor/bin/maintainer release:create</code> from the project root.
                Expect status updates for both workflows. Maintainer creates the tag after both push
                runs pass on the exact release commit. If coverage is a job in
                <code>tests.yml</code>, use the single filename and make the workflow require a
                successful result from that job.
            </p>
            <p>
                Starting with Maintainer 1.15.0, the workflows share one 900-second wait by default.
                Set
                <code>release.workflow_timeout_seconds</code> to a positive integer to change it.
                The example above gives both workflows 30 minutes in total. If the wait expires,
                Maintainer reports the pending workflows, their last observed status, and links to
                the runs it found.
            </p>
            <p>
                During the wait, Maintainer shows the workflow, branch, commit, elapsed time, and
                run link when it becomes available. It reports whether GitHub has created the run,
                queued it, started it, or finished it. When GitHub provides job details, Maintainer
                shows the running jobs and their active steps.
            </p>
            <p>
                In Maintainer 1.14.8 and later, if the filtered GitHub Actions query returns no
                runs, Maintainer can use the workflow ID to check the 20 most recent runs. The most
                recent push run for the exact commit and branch must pass.
            </p>
            <p>
                If the branch push, workflow wait, tag push, or publication fails, stay on the
                release branch with the prepared commit at <code>HEAD</code>. Choose
                <strong>Versioning › GitHub releases</strong> from the menu. Maintainer shows the
                pending version and asks whether to resume. To resume directly, run
                <code>php vendor/bin/maintainer release:create --resume</code>. Rerun the workflows
                for that commit if the runner or network interrupted CI. If CI found a defect, fix
                it and prepare a new release commit. This recovery also works for releases without
                required workflows. Maintainer reuses the reviewed title and notes. For a prepared
                release, you can combine <code>--resume</code> with <code>--no-interaction</code>.
            </p>
            <p>
                If the project root contains a regular
                <code>package.json</code> file tracked by Git, Maintainer asks whether to sync it by
                default. The default answer is no. If you accept, Maintainer sets the top-level
                <code>version</code> field to the exact release version, such as
                <code>1.2.0-beta.1</code>. The update runs before the before-versioning callback and
                becomes part of the release commit. Starting with Maintainer 1.15.0, the same choice
                updates a regular root <code>package-lock.json</code> tracked by Git. Maintainer
                updates its top-level version and the version in <code>packages[""]</code> when that
                entry exists. The dependency versions stay as recorded in the lockfile. If either
                file is invalid or the write fails, Maintainer aborts the release and restores the
                working tree.
            </p>
            <p>
                Maintainer 1.14.0 inserts a missing <code>version</code> as the first property in
                <code>package.json</code>. If the property already exists, Maintainer updates it in
                place.
            </p>
            <p>
                To synchronize automatically in Maintainer 1.14.0 and later, add
                <code>maintainer.syncVersion</code> with the JSON boolean <code>true</code> to the
                tracked root <code>package.json</code>. During <code>release:create</code>, expect
                the selected version to appear before the before-versioning callback. Omit the
                setting or set it to <code>false</code> to keep the confirmation prompt.
            </p>
            <CodeExample
                label="Synchronize package.json automatically"
                language="json"
                :code="automaticPackageVersion" />
            <p>
                Automatic fixes run after <code>CHANGELOG.md</code> is written and before any
                release file is staged. Maintainer then asks whether to run the configured checks,
                defaulting to yes. The release controls its own commit, so its internal
                non-interactive <code>quality:fix</code> invocation never offers to create a
                separate quality commit. Unavailable tools are skipped using the normal
                <code>quality:fix</code> and <code>quality:check</code> rules. If an available fixer
                or accepted check returns a failure, Maintainer aborts the release before committing
                and restores the original worktree.
            </p>
            <p>
                Every GitHub release title uses
                <code>TAG - compact outcome</code>, for example
                <code>1.2.0 - Add deployment health checks</code>. Maintainer adds the exact
                selected tag itself and normalizes AI output that already contains a version. Before
                creating the release commit or publishing, the generated title opens in a multiline
                editor so you can read and refine it. The edited title must keep the exact selected
                tag and a non-empty, single-line outcome of at most 100 characters.
            </p>
            <p>
                In Maintainer 1.14.0 and later, the AI returns the release outcome and sections of
                changes as structured data. Maintainer adds the version to the title and renders the
                Markdown headings and bullets.
            </p>
            <p>
                Git remains authoritative for changelog hashes. Unknown AI hashes are discarded, and
                every omitted real commit receives a deterministic entry derived from its subject. A
                release with no commits since the baseline stops before generating changelog entries
                or release notes.
            </p>
            <p>
                Changelog generation requests strict structured output so providers that support
                strict schemas enforce the allowed Conventional Commit types. Maintainer also
                validates the response locally. An invalid type aborts the release and identifies
                the affected commit, received value, and allowed types. This error indicates an
                invalid response field; it does not establish that the changelog exceeded a size
                limit.
            </p>
        </ProseSection>
    </div>
</template>

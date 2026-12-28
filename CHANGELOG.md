# Changelog

## [1.9.3] - 2026-12-28

### Documentation

- **Document the stable Filoquent 1.0.0 release** (`4fb2740`)
  Marks Filoquent 1.0.0 as Stable in the catalog, switches the site's Composer requirement from the beta series to stable 1.x, and updates the installation guide to pin `artisan-toolbox/filoquent:1.0.0`. The guides clarify that field storage options on `AsFile::using()` and `#[File]`, along with dashboard controls, are stable despite preview wording in the bundled Boost skill. Installations upgrading from beta.10 need no new migrations if they already use maintenance tables and managed UUID indexes. Customized dashboard views must pass the filtered `total` to each report and retain `$activeConnection` for temporary-link forms. Older upload-ledger or Redis recovery-journal deployments must migrate each writer, add managed UUID indexes, and replace scheduled `filoquent:resolve-pending` calls with the maintenance workflow before resuming cleanup. Tests now check the Stable labels and the supported version range (`>=1.0.0`, `<2.0.0`), verify the quarantine temporary-link route for a 64-character ID, and retain coverage for exact-version installation commands and maintenance command help.

## [1.9.2] - 2026-12-23

### Documentation

- **Document Core 1.7.0 utilities** (`d2ec30a`)
  Adds four guides and links them from the Core overview. The key-value guide explains how to reshape arrays and objects, preserve or alias fields, and convert backed enums into filterable, sortable option lists. The number-formatting guide covers localized currency spelling, including Spanish labels and translation overrides, and rounding to a multiple with optional bounds. The string-formatting guide shows static and fluent calls for character masks and personal names, including UTF-8 input, partial masks, and name particles. The regex guide demonstrates format validation, ordered hashtag extraction, and character filtering through the facade or injectable service. The documentation app now requires artisan-toolbox/core ^1.7.0, and the guides identify which features require Intl or BCMath. The Brazilian Values guide also documents Spanish validation messages for the es locale. Feature tests verify the guide pages, navigation order, installed-version labels, Composer install commands, and documented examples. The app also scopes parse5 ^8.1.1 overrides to @lit-labs/ssr and @parse5/tools to address GHSA-wp8c-jm64-5g84, without affecting the separate Front Awesome lockfile or removing the npm audit check. No application API migration is documented.

## [Unreleased]

### Documentation

- Install Filoquent 1.0.0 and mark it stable in the catalog and guides. Document the beta upgrade path, field storage options, and the localized maintenance dashboard with filtered totals, page sizes, model details, and verified temporary links.
- Document the published Core 1.7.0 release and install its Composer archive. Add guides for enum and collection key/value lists, number and string formatting, and Regex validation and character filtering. Document Spanish currency labels and Brazilian validation messages.
- Refresh the compatible Laravel and testing dependencies and install the patched parse5 8.1.1 dependency for Lit SSR and its parser tools. Verify their integration and retain the frontend audit gate.

## [1.9.1] - 2026-12-15

### Documentation

- **Document the Maintainer 1.15.0 release workflow** (`d55b43f`)
  Record the installation of Maintainer 1.15.0 from its published Composer archive and update the package documentation and version assertions. Explain that `php vendor/bin/maintainer commit --release` creates separate work and release commits locally, offers to rerun local checks after updating the version and changelog, and pushes both commits to `origin` in one branch push. The work commit no longer has a separate CI gate: configured `release.workflow` checks must pass on the exact release commit before Maintainer pushes the tag and publishes with `gh release create`. If `release.workflow` is missing or null, Maintainer pushes the tag after the branch push without waiting for CI. When workflow checks are configured, `origin` must have exactly one fetch URL and one push URL, both pointing to the same GitHub repository. Document the shared 900-second workflow timeout, including on resume, and clarify that `release.workflow_timeout_seconds` must be a positive integer even when no workflows are configured. Timeout diagnostics report pending workflows, their last observed statuses, and available run links. Maintainer saves the prepared commit, tag, title, notes, and repository resolved by the GitHub CLI before pushing the branch, so operators can use `php vendor/bin/maintainer release:create --resume`, optionally with `--no-interaction`, after a branch push, workflow wait, tag push, or publication failure.

## [1.9.0] - 2026-12-11

### Documentation

- **Document Front Awesome beta.17 and Web Awesome 3.16** (`4ab39c0`)
  Updates the Front Awesome documentation to beta.17 and the Web Awesome catalog baseline to 3.16.0. The catalog now distinguishes the 99 upstream elements (81 Core and 18 Pro) from the 96 exported wrappers (78 Core and 18 Pro). Ambiance, Timeline, and Timeline Item are listed as experimental native Core elements with planned wrappers; they are not yet available as Front Awesome wrappers. The theme compatibility record reports passing Core 3.16.0 checks for the base theme, optional PrimeVue integration, and legacy spacing, including native spacing on both sides of Input adornments. The Include demo shows how to load either the #install section of an external HTML file or the whole file using without-fragment. That prop requires Front Awesome beta.17 and Web Awesome 3.16 or later in the selected edition, and it does not change how same-page #id references resolve. Browser tests verify that section mode excludes content outside the fragment, whole-file mode includes it, and resetting removes the Include element. Documentation search tests are updated for the new catalog baseline. Upgrade guidance notes that VueUse moves from v12 to v15, that beta.17 requires VueUse 15.1 or later within v15, and that users should check Vue and Node.js compatibility before upgrading.

## [1.8.0] - 2026-12-09

### Documentation

- **Document Filoquent’s per-field storage options** (`2a57cfe`)
  Document how to configure storage for an individual file field with `AsFile::using()`, including the disk and visibility used when writing files. Distinguish S3 object metadata (`cacheControl` and `contentDisposition`) from signed `temporaryUrl()` response overrides (`ResponseCacheControl` and `ResponseContentDisposition`), which do not change the stored object’s metadata. Add documentation tests for the field-storage links and examples.

- **Update the Filoquent and Core upgrade guides** (`644766b`)
  Update the documentation site for Core `^1.6.1` and Filoquent `^1.0.0-beta.10`, and display installed package versions in the docs. Share the Composer install command and releases link across Filoquent pages, and update the quickstart to migrate the database, save a file, and read it back in Tinker. Add an illustrated lifecycle guide covering the first upload, database-maintained upload UUID indexes on MySQL, PostgreSQL, and SQLite, owner lookups in batches of 250 UUIDs on the database writer, and maintenance through `filoquent_assetless` and `filoquent_quarantine` with a 30-full-day quarantine. Refresh the standalone dashboard, file attributes and cast precedence, naming, typed asset variants, GD middleware, and backfill examples. Show how to use `setAttribute()` when an IDE flags direct assignment, and explain when regenerating a missing asset can write to storage during a read. Update the navigation icon and documentation tests to cover the new guide, installed versions, middleware scaffolding, maintenance commands, contributor checks, and disposable database testing. Rewrite the Core S3 guide for 1.6.1: `core:s3-versioning` now only enables or suspends bucket-wide versioning on a writable S3 disk with no root or prefix. Explain the adapter and AWS permission requirements, the default disk, the 15-minute wait after first enabling versioning, and why suspension leaves existing versions intact. Before upgrading from Core 1.6.0, replace scripts that use `status`, `list`, `summary`, or `prune`; remove references to the `S3Versioning` facade and `PruneS3Versions` job; stop scheduling or dispatching pruning jobs; finish or remove pending jobs; and delete `edited_days` and `deleted_days` from published configuration.

### Maintenance

- **Record the 1.7.3 release** (`daa736f`)
  Prepare the 1.7.3 release and record its Filoquent 1.0.0-beta.9 documentation updates in the changelog. This historical entry is separate from the documentation site’s beta.10 requirement for 1.8.0.

## [1.7.3] - 2026-12-09

### Documentation

- **Update the Core 1.6.1 and Filoquent beta.9 upgrade guides** (`644766b`)
  Clarifies that Core 1.6.1 supports only enabling or suspending S3 bucket versioning through `core:s3-versioning`. The guide explains disk selection, the optional S3 adapter, and the need for a writable disk without a root or prefix. For upgrades from 1.6.0, it documents the removal of the `status`, `list`, `summary`, and `prune` actions, the `S3Versioning` facade, and the `PruneS3Versions` job. Before upgrading, remove pruning schedules and dispatches, finish or remove queued pruning jobs, delete the obsolete `edited_days` and `deleted_days` settings from published config, and update scripts to use `enable` or `suspend`. Use provider tools for version inspection and retention. The quality notes record a check that the published commands reject `prune`.

Updates the documentation site's package requirements to Core `^1.6.1` and Filoquent `^1.0.0-beta.9`, derives displayed versions from installed Composer packages, and adds a shared, version-pinned Filoquent install command with a link to published releases. The Filoquent guides cover upgrades from earlier betas, automatic upload UUID indexing for new `filoquent()` columns on MySQL, PostgreSQL, and SQLite, and upgrade and rollback helpers for existing columns. They add a runnable first-file example and a JPEG upload middleware walkthrough, and explain how typed `Assets` variants can be backfilled with `regenerateMissing(['preview'])` without replacing the original or an existing preview. The guides distinguish opt-in regeneration that writes to storage on read from a passive `isset()` check, and explain why missing stored bytes require a health check rather than a metadata check. Maintenance configuration replaces the Redis upload-journal guidance while retaining the old anchor and the config publishing command.

Adds an illustrated Filoquent “How It Works” guide, links to it from the overview and installation pages, and groups the Files and Storage guides without changing their URLs. Adds support for same-page anchor redirects alongside existing cross-page redirects so legacy links reach the replacement sections. Refreshes documentation tests to check current examples, ownership lookup and cleanup guidance, installed-version display, metadata-driven install commands, contributor workflows, and navigation.

## [Unreleased]

### Dependencies

- Install Maintainer 1.15.0 from its published Composer archive.
- Update the documentation site's direct VueUse dependency to 15.1.0.
- Install Front Awesome 1.0.0-beta.17 and Web Awesome Core and Pro 3.16.0.

### Documentation

- Document the Maintainer 1.15.0 menu, the single branch push for combined releases, the workflow timeout, and recovery for prepared releases.
- Document the published Front Awesome beta.17, update the component catalog and theme compatibility record, and show how `Include` selects a fragment or loads a whole file.
- Document the MySQL UUID index upgrade and the shared MySQL and PostgreSQL test matrix for Filoquent.
- Add an illustrated Filoquent lifecycle guide and group the file and maintenance guides by task. Explain automatic UUID indexing at the point of use, and show how to search and page through dashboard findings.
- Add a visual guide to Filoquent uploads, indexed owner lookups, and the two directions of maintenance. Group file workflows and storage operations in the package menu while keeping existing guide URLs.
- Document automatic UUID indexing on new Filoquent columns, the helper for existing columns, and the rollback helper.
- Rewrite the Filoquent guides around one working upload. Add a JPEG middleware example, persisted variant regeneration, and walkthroughs for quarantine, the dashboard, and owner renames. Derive installation commands and version labels from the installed package.
- Document Filoquent 1.0.0-beta.9 from its published Composer archive. The installation guide uses the version installed by the documentation site and covers the upgrade from earlier betas.
- Show how to enable and suspend S3 bucket versioning with Core 1.6.1. Explain how to retire Core 1.6.0 pruning schedules, queued jobs, and obsolete configuration before upgrading.

### Maintenance

- Refresh the locked passkey dependencies to resolve the reported Composer security advisories.

## [1.7.2] - 2026-12-04

### Documentation

- **Keep the Dapter share example and its sources together** (`2d6e741`)
  Open View source in the catalog frame to inspect the Vue listing, Laravel controller, data source, and fictional records used by the live example.

## [1.7.1] - 2026-12-04

### Documentation

- **Manage S3 object versions with Core 1.6.0** (`1de6508`)
  Enable or suspend versioning on AWS S3 and DigitalOcean Spaces, inspect history, and recover a previous file. Preview retention before applying it. Schedule one root job per disk and split larger trees by folder depth, including Filoquent uploads. The documentation app installs Core 1.6.0 from its published Composer archive.

## [1.7.0] - 2026-12-03

### Documentation

- **Share Dapter listings from Laravel or Vue** (`01cff05`)
  Use the interactive catalog to compare four URLs for the same filtered, sorted page. The guide covers the PHP and Vue builders, redirects, and protocol 2 share tokens. Open a link in a fresh session to restore the accepted state. The Maintainer guides also cover the required CI configuration and workflow lookup in 1.14.8. The documentation app refreshes compatible Composer and npm dependencies and pins its CI setup action to Maintainer 1.14.8.

- **Format saved values with Front Awesome Masker** (`d39c2a1`)
  Use one Brazilian postal code template to format a saved value and edit it with Masked Input. The guide demonstrates `format()`, `apply()`, and localized strict-mode errors with Front Awesome 1.0.0-beta.16.

- **Try the Web Awesome 3.15 wrappers** (`033bef2`)
  The Media and Helpers guides add live examples of Code Highlighter, Counter, Lightbox, Lightbox Item, and Number Ticker. The examples show code copying, countdown completion, gallery navigation, and configurable number formatting. Use Web Awesome 3.15.0 or later in the selected edition.

## [1.6.6] - 2026-12-03

### Fixes

- **Update Front Awesome to beta.14** (`7d858c2`)
  Install the published `1.0.0-beta.14` Composer archive and refresh its frontend copy. Verify in the browser that the selected city stays highlighted while the search field has focus.

### Documentation

- **Document focus and selection in the searchable Select** (`a2a5683`)
  Open the City Select with Salvador selected to see the search field receive focus and the selected option stay highlighted. Both indicators use the active Web Awesome theme.

## [1.6.5] - 2026-12-02

### Documentation

- **Explain which CI checks are required for releases** (`25ef506`)
  Explain that the required workflows share one 15-minute wait per commit. Document how the Maintainer source preview keeps the work commit and stops before release preparation when `release.workflow` is missing or null.

- **Document the Maintainer 1.14.7 release and resume workflow** (`9d22f47`)
  Raises the `artisan-toolbox/maintainer` Composer constraint to `^1.14.7` and updates the documented Maintainer version to 1.14.7. The guides explain that `php vendor/bin/maintainer commit --release` checks CI on the work commit before version selection, then checks CI again on the separate release commit before tagging or publication. To resume an interrupted release, use Versioning › GitHub releases or `php vendor/bin/maintainer release:create --resume`. Resuming at the work-commit stage requires interactive mode, the same branch with the work commit at `HEAD`, and a clean working tree. Resuming at the prepared-release stage requires the prepared release commit at `HEAD`.

## [1.6.4] - 2026-12-01

### Documentation

- **Document Maintainer 1.14.6 deployer key workflows** (`2e4eb62`)
  Update the publishing, SSH key, and secrets-resolution guides to explain how Laravel applications can use `vendor/bin/maintainer config:publish` to generate a passphrase-free OpenSSH Ed25519 identity or import an existing one. Key generation now prompts for an editable comment instead of an email address, defaulting to `deployer@{username}` or `deployer@local` when no username is available. Identity setup runs after overwrite approval, and rejected imports leave existing secrets unchanged. Only the encrypted private key is stored under `ssh_key`, using the template's default `APP_KEY` rather than an existing override. Laravel packages still skip identity setup, and `ssh:public` prints `# Maintainer deployer key` above the public key for inclusion in `~/.ssh/authorized_keys`. Update the documented version and pinned CI action to 1.14.6, raise the Composer requirement to `^1.14.6`, and align the documentation feature tests with the new version across the Maintainer overview, code quality, fixes and CI checks, configuration, and versioning pages.

## [1.6.3] - 2026-12-01

### Documentation

- **Document resumable releases in Maintainer 1.14.5** (`083edc7`)
  Updates the Maintainer package documentation to 1.14.5 and describes how maintainers can resume an interrupted release instead of starting over.

- **Clarify AI release safety in the Maintainer preview** (`ad18488`)
  Explains that Maintainer 1.14.5 groups small files and analyzes every eligible diff fragment, up to 24,000 bytes per fragment, rather than stopping after 16 fragments. Generated output, dependencies, coverage files, lockfiles, and minified assets remain excluded. The preview also explains that Maintainer processes the full commit list in batches of up to eight and reports progress. It retries transient provider errors once and splits batches of two or more commits when it hits a context or output limit or when a timeout recurs.

## [1.6.2] - 2026-11-28

- Install Front Awesome `1.0.0-beta.13` through Composer and refresh its frontend copy. Run the Rich Text Editor example with licensed Web Awesome Pro 3.15.0.
- Document the shared theme, migrate the site's spacing unit into its application branding layer, and use numeric spacing utilities in the roadmap.
- Document Button's named slots, Popup's return to a slotted anchor, and native form submission after a Textarea or Slider reset.

## [1.6.1] - 2026-11-27

- Install the published Core `1.5.0` and Front Awesome `1.0.0-beta.12` archives. Document Brazilian document and phone validation, editable masks and localized feedback, and the grouped Select and Pro Combobox APIs.
- Explain how to move default-slot options to the `options` prop and customize them with `#option`.
- Update the affected Symfony components and their required dependency to `8.1.12` to resolve the Composer security advisories.

## [1.6.0] - 2026-11-24

### Documentation

- Explain how Permit checks roles for permission use and restricts who can edit an assignment. Show how to combine role rules and how the editor preserves hidden assignments.
- Show an information badge in the permission editor demo. Update the app to Front Awesome `1.0.0-beta.11` and Permit `1.0.0-beta.5`, and document the catalog field that supplies the badge text.
- Keep all three columns in view on narrow screens in the DataView press schedule.

### Continuous Integration

- Check Dapter's valid and invalid TypeScript examples in the type-checking step. Verify the badge and its icon in the permission editor browser test.
- Allow 35 minutes for each PHP job to install Chromium and complete the full browser suite.

## [1.5.0] - 2026-11-24

### Documentation

- **Document DataView table feedback and skeleton rows** (`a72eacd`)
  Adds a runnable notebook inventory example and expands the DataView layout guide and reference for Front Awesome 1.0.0-beta.10. The default layout keeps the headings and shows loading feedback in one cell spanning every column. The replacement layout hides the table while displaying a message. The example distinguishes an empty catalog from a search with no matches and documents how to customize both the loading and empty slots.

    Readers can switch between feedback layouts and try custom skeleton cells with reduced-motion support. Skeletons keep the headings in both layouts. The demo reuses the last accepted page length when available and uses two rows on the first load or after an empty page. Older Front Awesome versions still show the example source. The quickstart, filtering, and ordering guides identify the controls introduced in beta.9.

### Continuous Integration

- **Require the docs workflow before publishing releases** (`bad9184`)
  Configures Maintainer to publish releases after both PHP jobs in `tests.yml` pass for the exact release commit.

## [1.4.0] - 2026-11-21

### Features

- **Add an expiring npm audit exception and document Vue type checking** (`1b7ef07`)
  Adds a time-limited npm audit exception so the accepted finding is not ignored indefinitely. Also documents the Vue type-checking workflow so contributors know how to verify Vue types separately from the asset build.

- **Add runnable Dapter action and data-source demos** (`98746d7`)
  Adds a public, two-record demo data source with a shared write counter and fixed two-record pagination. Its examples cover Visit and HTTP actions, write authorization, resolving an integer input to a target record, Form Request validation without an action-level authorization attribute, and a write followed by a 422 response to show that a validation error does not itself imply rollback. Companion sources show how to register external actions and their policies through attributes, source options, or configuration; the configuration example restores the previous settings afterward. The updated demo documentation keeps SQLite as the default and shows how to opt in to PostgreSQL comparison demos with a dedicated fixture database.

### Fixes

- **Keep Dapter’s simple pagination readable at 375 px** (`3e43822`)
  Adjusts the Dapter documentation layout so the simple pagination example remains readable on 375 px-wide screens. The change is limited to the documentation display and does not alter pagination behavior.

### Documentation

- **Expand DataView guides with interactive demos** (`bbe16b0`)
  Adds a DataView tutorial and task-focused guides, with topic icons, active-page highlighting, and redirects from the previous development URLs. A print-shop demo uses the same adapter across table, list, and grid views so readers can compare layouts and try a single View options dialog, combined field searches and filters, multi-column sort priorities, record counts, pagination, selection, writes, and live updates. Also adds an interactive `v-scrollbar` guide, redirects the old theme anchor, applies the branded scrollbar to site navigation, and updates the Web Awesome catalog to 3.15.0.

- **Document PHP 8.6 compatibility across package releases** (`b294059`)
  Records PHP 8.5 and 8.6 compatibility for nine package releases. Clarifies that the documentation application requires PHP 8.5 or later within the PHP 8.x series and that CI covers both PHP 8.5 and 8.6. The documentation does not make PHP 8.6 the minimum requirement.

- **Update package release guides and standardize documentation CI** (`e2b1fe3`)
  Updates the documentation application to Dapter beta.2, Filoquent beta.6, Front Awesome beta.5, and Permit beta.1. The Permit quickstart now installs from Packagist and explains the assignment-table migration needed for signed-in readers. CI checks the distribution lock first and uses Maintainer 1.14.4 for dependency setup with strict Composer validation and Node 24. It uses `composer ci:assets` to build assets and verify the search index, and `composer ci:check` for quality checks. Frontend installation uses `npm ci` without lifecycle scripts, audit, or funding output and fails explicitly if `WEBAWESOME_NPM_TOKEN` is missing, so fork pull requests without the secret cannot complete that step. Browser checks install Chromium’s headless shell, run the app with migrated SQLite and a database cache, prepare the Dapter literal demo, and start Reverb and a Redis worker for the `demos` queue. The workflow also supports manual runs and cancels superseded ones. Contributor guidance now requires checking every Artisan Toolbox package for the same diagnosed failure or critical runtime defect, using the smallest relevant check—including `prefer-lowest` when the stable lane passes—and recording fixes, verification blockers, or pending out-of-scope cases.

- **Record plural whitespace and Inertia DevTools test coverage** (`e030587`)
  Updates the changelog to record test coverage for whitespace in plural translations and for Inertia DevTools, making those verification changes visible in the release history.

### Continuous Integration

- **Test the documentation application on PHP 8.6** (`460250e`)
  Adds PHP 8.6 as an independent lane alongside PHP 8.5 in the documentation CI matrix. Both lanes run on Ubuntu 24.04 with a 25-minute timeout and a health-checked Redis 7 service, allowing compatibility failures to be identified by PHP version.

### Maintenance

- **Standardize package README badges** (`0a3d3ce`)
  Updates README badges and documents how Maintainer should regenerate package headers. Published packages start `readmeHead()` with a release-version badge linked to GitHub Releases, followed by a static Packagist badge linked to the package listing; unreleased packages use an in-development badge. Numeric versions stay in badges, while compatibility ranges and constraints belong in the linked installation guide. The policy calls for package-scoped Composer stability flags such as `@beta` when needed and asks contributors to verify that installation commands resolve and that Maintainer regenerates the expected header. Refreshes the standards manifest and lockfile to version 1.3.0 without changing their schema version.

## Unreleased

- Document **Commit and release** in Maintainer 1.14.7. Required GitHub Actions workflows must pass on the work commit before version selection and on the release commit before publication. Explain how to resume either stage.

- Match sidebar icons to the tasks in the package guides, including notifications, file lifecycle, request protocols, and delivery guarantees.

- Give each DataView guide a task icon in the sidebar and highlight the current page. Link child guides back to the DataView tutorial and make the first example easier to follow. Give the remaining sidebar pages topic icons and distinguish the Dapter design guides.

- Explore the DataView development preview through one View options dialog. The guides show how to apply and remove a filter, combine field searches, set sort priorities, and adjust paging while keeping quick search and page navigation in view.

- Try multi-column ordering on a print schedule with tied deadlines. The development preview shows each accepted priority beside its direction. The paging guide also demonstrates keeping the footer in view on a short final page.

- Explore a working print shop support queue in table, list, and grid views. The Front Awesome DataView guides also demonstrate standalone search, field filters, accepted counts, and pagination with a shared adapter in the development preview.

- Document PHP 8.6 alongside PHP 8.5 in package requirements and guides. Update the documentation catalog and installation examples for the nine package releases that test both versions.

- Document the newly published package versions, verify the published permission editor in Chromium, and run the quality checks with bounded Pest and Vitest workers.

- Document the shared Maintainer root action across the package CI workflows and the Dapter archive gate before dependency installation.
- Document Maintainer's PHP 8.5 and 8.6 test matrix and how it verifies the distributed PHAR.
- Document terminal progress for AI release recommendations and diff summaries.

- Clarify the Maintainer release preview, post-publication hook, diff size limit, and PHAR rebuild step for contributor tests.

- Document release recommendation explanations, structured commit messages and release notes, separate AI locales, model overrides, and terminal output showing the resolved provider and model.

- Document the interactive commit and release actions, optional deployment of the published tag, and use of Maintainer as the Actions quality gate for its configured tools.

- Document automatic `package.json` version synchronization and the position of a new version in the Maintainer release workflow.

- Show how the Maintainer source checkout runs strict quality checks in GitHub Actions and how to set the parallel Pest worker count.

- Document release progress, multiple required workflows, and strict quality checks in the Maintainer source preview.

- Use the same asset, search, and quality commands in local development and GitHub Actions. Cache public Composer downloads and keep the licensed npm installation outside shared caches.

- Keep the Dapter simple pagination guide readable on narrow screens by separating the method name and its argument. Verify page width at 375 pixels in Chromium.

- Update the documentation application to the latest published Artisan Toolbox releases, including Dapter beta.2, Filoquent beta.6, Front Awesome beta.5, and Permit beta.1. Install Permit from Packagist in the quickstart and migrate its assignment table for signed-in readers.

- Prepare the browser CI job with a SQLite search fixture, a Redis worker, and a local Reverb server. Accept the workflow's loopback URL in the Dapter browser scripts.

- Add the package README badge policy to the shared contributor standards.

- Document the separate version and Packagist badges and identify the published Permit beta alongside the source preview.

- Show how to set the default Front Awesome scrollbar variant for the DataView table, print preview, permission editor, and other regions using bare `v-scrollbar`.

- Use the Front Awesome brand scrollbar on the documentation sidebar and the desktop On this page outline.

- Give the Front Awesome scrollbar directive a guide under Appearance and branding, with live controls for color, auto-hide, and track clicks. Redirect the previous shared theme fragment to the new guide.

- Align package skill adoption guidance with current releases and show how to discover the Maintainer skill in Boost. Clarify the Filoquent beta.5 clean migration baseline and safe debug values.

- Require Dapter `^1.0.0-beta.1`, refresh its Composer and frontend locks, and align current package identity, installation, and DataView guides with the beta release. Preserve historical alpha verification records.

- Document the unpublished PostgreSQL prepared-vector field filter with inclusive exact L2 distance, preserved source ordering and paging, and a task-authorized code-only example exception backed by native package tests. Keep earlier ranked-retrieval research as historical evidence.

- Document local UUID browser state, fixed lifetimes, class declaration versions, authorized restoration, and portable share URLs. Extend the existing Dapter and borrowed DataView examples with reader-triggered share export and browser checks.

- Document the unpublished Permit authorization preview with a runnable Gate quickstart, Artisan command reference, and a reversible assignment migration. Link the Permit and Front Awesome guides and exercise Laravel authorization in their shared fictional-account editor demo.
- Document the permission editor's content-aware height and separate discard confirmation.

- Correct the Front Awesome installation command for Composer's default stability policy and identify Dapter 1.0.0-beta.1 as the published beta throughout its working guides.

- Added a DataView tutorial and task guides for layouts, search, ordering, selection, paging, writes, and live records. Existing development links redirect to the tutorial and the corresponding guide sections.

- Require Front Awesome beta.3 for the published DataView export and synchronize the Composer and frontend locks for standalone builds.

- Give PHPUnit a fixed synthetic application origin so action fixtures do not depend on a developer's environment file.

- Add an expiring, advisory-specific picomatch audit exception while preserving failures for other moderate-or-higher advisories and npm errors.

- Explain Front Awesome's portable DataView negative Vue type check and compiler failure reporting.

- Explain Laravel-version-specific plural condition whitespace in Front Awesome's generated localization catalog and contributor checks.

- Disable Inertia DevTools during PHP tests, including tests that switch to the local environment, to prevent development-history access and related memory exhaustion.

- Clarify Dapter's minimum-dependency static-analysis checks and sequential simple-page rows for Eloquent collections with custom keys.

- Explain Dapter's project-owned 512M test memory budget and regression checks starting from PHP's 128M default.

- Separate entity record-action query requirements from advanced reporting reads, with source-fence regressions and a practical Resource alternative.

- Verify Git-backed Dapter alpha artifacts, opaque string record-action URLs, bounded source rejection, registered live action contexts, and renewed private admission. Add a focused public string-selector example and preserve native authorization checks.
- Index displayed public PHP helpers without executing them, preserve searchable task guides, and confine example paths across POSIX and Windows path platforms.

- Update the Front Awesome catalog for Web Awesome 3.15.0. It covers 78 Core elements and 18 Pro-only elements, with six experimental elements marked In future.

- Organize the Dapter preview into feature groups with practical search, filter, sort, pagination, action, and refresh recipes. Preserve existing URLs and anchors, use task-specific menu icons, lead with working public controls and named results, and keep protocol details in secondary disclosures and reference guides. Synchronize guidance with the verified backend and frontend review fixes.

- Document Filoquent's unpublished single-migration baseline for clean installations, complete schema creation, optional publishing, and guarded rollback. Update contributor checks and remove historical migration upgrade instructions.

- Reject SQL String literal declarations on connections with registered beforeExecuting callbacks, including strict and unused declared searches, because callbacks can change execution after admission. Numeric-only declarations retain their existing prerequisites.

- Document source-owned default case and accent folding, explicit strict literal declarations and captured configuration, aware custom drivers, SQLite SQL execution, and preview migration through focused verified public demos. Publish separate vector and pagination research findings with portable CLI experiments, sanitized native results, current unsupported-request demos, and evidence-backed public API deferrals.

- Document equal-valued form-control rebinding and regression coverage that prevents pending autofill from crossing field or form identities.
- Document the unpublished Dapter source-specific comparisons with focused Collection locale, PostgreSQL full-text, and capability guides, fictional native fixtures, public-API demos, and discovered behavioral coverage. Preserve the installation journey and distinguish unavailable optional modes from failed probes.

- Document and verify unreleased form-control autofill synchronization, including OTP recognition hints, leading-zero submission, Shadow DOM events, browser restoration, Date-compatible setters, and script-submission limits.

- Replace the DataView laboratory renderer with the unpublished public Front Awesome component. Demonstrate shared Dapter ownership, configurable table, grid, and list layouts, server capabilities, authorized actions, and source-aware traversal and infinite append.

- Document and demonstrate the unpublished Dapter Resource, live authorization, committed replacement, revision race, and polling APIs with isolated fictional principals, current provider reconstruction, actual installed route fixtures, discovered public-setting coverage, and focused component and route checks.

- Reject advanced saved positions restored into default offset owners without an HTTP request, URL rewrite, or stuck loading state.

- Document the unpublished Dapter simple and cursor preview in four focused guides with actual Collection and isolated SQLite execution, optional-count declarations, registered traversal drivers, scope and expiry recovery, source-paging Vue controls, discovered coverage, and production browser verification.

- Synchronize Dapter's roadmap and historical design guidance with the implemented native-action, composed-read, Resource, polling, and live-update preview. Document complete order-preset obligations and exact Bundler versus conservative NodeNext 3.0.3 types.
- Document Dapter's optional PHPStan 2.3 configuration, Composer automatic discovery, manual inclusion, duplicate-include prevention, and preservation of ordinary unused private-method errors.

- Document the unpublished Dapter native-action and composed-read preview through focused task guides, isolated session and in-memory SQLite fixtures, functional Vue controls, backend-generated wire fixtures, and discovered public-setting coverage. Preserve the installation and first-listing journey.

## [1.3.0] - 2026-11-17

### Features

- **Add shared design fixtures page and tests** (`f2cfbe5`)
  Introduces a shared design fixtures page for the dapter-docs documentation experience and adds corresponding automated tests. This expands the documentation surface to consolidate design-related fixtures in one place, and improves quality by ensuring the new fixtures page is covered by tests. User impact is primarily on documentation/dapter-docs development and validation; it should not change runtime application logic beyond the docs tooling itself.

### Documentation

- **Update phase 0 evidence and frontend peer requirements** (`83be3bd`)
  Updates the dapter documentation for phase 0 evidence and the required frontend peer setup. This clarifies author expectations and dependency/peer requirements to ensure phase 0 work includes the right evidentiary artifacts and that frontend peer constraints are satisfied, reducing integration ambiguity and review churn. User impact is limited to documentation/readme guidance and compliance clarity; no runtime behavior or public APIs are changed.

- **Adopt ATB documentation UI reuse rule for Vue components** (`1f5c452`)
  Updates documentation guidance to adopt a specific “ATB-documentation UI reuse rule” for Vue components. The rule directs authors to reuse UI components by inspecting the public exports (props/events/slots) from `@artisan-toolbox/front-awesome`, and to use the provided Web Awesome Vue wrapper components instead of building parallel controls or copying internals. It further emphasizes preserving semantic HTML, Inertia navigation behavior, and accessibility/keyboard/focus ownership, and instructs authors to document contract limitations when public APIs cannot support required behavior. This affects how teams implement documentation UI in the `docs` Vue application (authoring/compliance policy only), without changing any runtime code behavior by itself.

## [1.2.0] - 2026-11-13

### Features

- **Publish Filoquent 1.0.0-beta.3 documentation and release filoquent:status command docs** (`c3151ab`)
  Updates the documentation release artifacts and onboarding content for Filoquent to align with the published Filoquent 1.0.0-beta.3. Introduces an **Unreleased (Documentation)** section that adopts the beta.3 docs into the documentation application (including package metadata, installation guide, and overview). Adds `filoquent:status` as a released command in the documentation, documenting its behavior in detail (connection probes, effective Redis parameter handling, upload counters, read-only behavior, and exit codes) alongside the existing health/audit information. This matters for users consuming the docs because command references and installation/overview details now match the beta.3 release rather than prior previews. No API changes are described, but users should expect documentation to reference `filoquent:status` as a supported command and to use the updated beta.3 installation/requirements wording.

- **Publish Dapter preview docs and update Filoquent beta 2 docs** (`9d73cbd`)
  Adds publication of Dapter preview documentation and updates the Filoquent beta documentation set to reflect the next beta iteration. Concretely, documentation metadata and UI/test text are revised to move away from “development/unpublished preview” phrasing toward the appropriate released alpha/beta statuses. This improves accuracy and user trust by ensuring the docs reflect what is actually published and supported, and by standardizing the documentation labels/wording that users rely on when planning installation and usage.

- **Publish Filoquent alpha 1 docs and revise installation flow to match 1.0.0-alpha.1** (`d7aa472`)
  Publishes **Filoquent alpha 1** documentation and revises the installation flow to match the published **1.0.0-alpha.1** release. The installation guide is updated to use Packagist-based installation guidance and to rely on commands derived from locked/versioned information rather than prior assumptions about local checkout or source previews. The docs and related metadata are updated to remove/avoid prerequisites tied to “local preview/source preview” workflows, so users following installation steps should now follow a more standard dependency-based path. Compatibility-wise, users who previously relied on the old preview-oriented installation prerequisites may need to follow the new Packagist/locked-version workflow; no runtime API behavior changes are described, but installation/command guidance in the docs is affected.

## Unreleased

- Keep preference reconciliation on the current URL and browser history entry after Back, Forward, cached navigation, and explicit refresh. Preserve unrelated query parameters and fragments used by interactive examples.

- Add focused Dapter Vue preview guides and public-API demos for declared controls, independent definition decoding, shared table and grid state, full replacement and reset, URL history namespaces, and declared scroll regions. Keep protocol 1 as the default and document the field-control slice separately from the subsequent native-action and composed-read additions. Live updates remain unavailable.

- Add focused public-API demos for Dapter backend v2 field search, ordering, typed scalar and multiple filters, inherited declarations, removal attributes, source aliases, and registered drivers. Preserve the Vue adapter's v1 listing contract and document the implemented backend subset separately from future design.
- Document native database comparison and null-order differences, strict column types, canonical v2 state, unidentified metadata, and zero-match count semantics. Extend discovered demo coverage and real HTTP, component, and browser checks.

- Document canonical temporary paths and directory-alias regression coverage in Dapter's packed-consumer check without changing the application's Vite configuration.

- Clarify Dapter generator name validation for missing and non-string Artisan arguments. Document explicit Testbench provider registration and refreshing package discovery after a Composer installation that skips scripts.

- Correct the Dapter frontend requirements to Inertia Vue and Core 3.0.3 or later within 3.x, and Vue 3.5.40 or later within 3.x. Document the minimum peer checks, registry access for packed consumers, and portable configuration publication verification.

- Review Dapter phase 0 against runtime and shared-fixture evidence. Reject deferred SQLite query callbacks before listing SQL and sanitize invalid native counts and page cardinality failures while preserving attribute-only projection. Clarify the lifetime of trusted native builders and keep test-only source classes out of optimized autoload discovery.

- Define shared Dapter acceptance fixtures for current sources, declarations, proposed operations, state transitions, projection, and channel audiences. Separate executed behavior from specification cases and pin native database targets without claiming new driver support.

- Record proposed Dapter action policies through attributes or options, server-filtered action metadata, and authorization checks on every execution.

- Settle Dapter query defaults and count contracts with checked scalar domains, literal search, numeric parsing, and zero-match offset arithmetic. Verify current default sizes, bounded counts, and stable SQLite ordering without enabling future query operations.

- Keep Dapter tests under PHPStan and Rector while preventing automatic factory-trait insertion into its factory-free Eloquent fixture. Package runtime and consumer APIs are unchanged.

- Install Front Awesome 1.0.0-beta.2 and refresh its Composer-delivered frontend so preference choices persist in encrypted cookies after session removal. Resolve the already-declared Filoquent 1.0.0-beta.4 requirement while preserving the local Dapter preview. Correct preference guides to identify the beta.2 cookie default.

- Discover Dapter command options through Artisan's public input definition, including commands declared with PHP signature attributes.

- Settle Dapter source and record boundary contracts with a working scoped-source demo and checked planned identity metadata, channel audience, driver binding, and optional revision specifications. Preserve the current v1 endpoint and public constructors.

- Add focused Dapter read protocol v1 and failure references with public endpoint demos and a shared PHP/frontend contract corpus. Define planned version 2 operations, paging, action outcomes, and state transitions through checked design references without exposing future runtime APIs.

- Document Filoquent's explicit native test connection teardown, including late-created aliases and reader/writer handles, while preserving normal PostgreSQL capacity and full two-worker dependency lanes.

- Document Filoquent's development-only PHPStan upper bound below 2.3.6 while Pest type-coverage plugin 5.1.0 depends on the removed `AnalyserResult::getCollectedData()` method. Preserve uncached 100 percent type coverage and both dependency lanes.

- Add a focused Dapter server-authority guide and executable request-boundary demo. Document driver-bound offset acceptance, immutable declaration layers, built-in error enums, and bounded request acknowledgements.
- Document Front Awesome's translation watcher recovery for newly created configuration, atomic saves, and recreated directories, including Laravel working directories outside the Vite root.

- Document Front Awesome's development-only PHPStan compatibility bound and uncached 100 percent type-coverage verification after the PHPStan 2.3.6/Pest plugin 5.1.0 CI incompatibility.

- Document Front Awesome's unreleased persistent cookie preference store, configurable lifetime, active-session migration, account isolation, and explicit session-storage opt-in. Extend browser verification to remove the session cookies and check that all four preferences survive.
- Ignore nested icon load errors in code-copy feedback, preventing false clipboard failure messages and layout shifts while testing preference updates.

- Document the implemented owner-scoped useDataAdapter handle with focused shared, independent, Ref, and getter examples. Separate source, paging, options, access, Gate, and composable guides instead of one scenario selector.
- Require Dapter's source entry to remain outside Vite dependency pre-bundling so components and composables share one development module graph. Verify the installation configuration and displayed bound example through public APIs.
- Move detailed Dapter proposals into six specialized design pages. Preserve historical roadmap fragments through server-owned destination metadata and the shared documentation layout.

- Extend the proposed Dapter roadmap with method-target filter and order attributes, dedicated action classes and internal action routes, native Inertia visit and HTTP response contracts, and per-DataStore composable ownership. Add chronological action delivery tasks without claiming these APIs are implemented.

### Documentation

- Present Dapter roadmap phases as a collapsible list with visible task cards and compact status badges beside their titles. Preserve progress calculation and direct phase and task links.

- Add a temporary DataView laboratory under Front Awesome development. Switch between table, card, and list layouts over the same Dapter page and review the proposed integration contract.

- Document the implemented local Dapter Collection and SQLite offset preview with a standalone quickstart, functional setting demos, guard and Gate prerequisites, optional configuration publication, JSON row limits, and decoder readonly behavior. Keep future driver registration and capability profiles separate from the current interface. Record the local installation and registry refresh limits, and compile the displayed minimal Vue examples in regression tests.
- Keep Dapter's frontend dependency on its Composer vendor path when installing a symlinked local preview, with shared generated instructions and a regression check.
- Refine the proposed Dapter roadmap around internal request-scoped options resolution, optional `WithOptions` for custom public `options()` hooks called exactly once, and complete PHP attribute shortcuts without a contract, trait, or provider requirement. Distinguish config-seeded `StoreOptions::make()` from `makeWithoutDefaults()` with no config values. Compose the selected baseline, inherited and concrete attributes, and explicit fluent declarations by key. Never reseed an empty baseline; validate required mode, positive size, and guard before protected work. Add typed `pagingMode(PagingMode)` and equivalent `Paging` metadata. Preserve unrelated declarations, distinguish uncalled defaults from explicit overrides, and plan whole-entry replacement, duplicate validation, and trusted capability-removal tombstones. Accept Closure or trusted invokable class-string global filter and order handlers with concrete signature validation, request-local container resolution after access and complete input validation, and identical enum binding in both declaration forms. Distinguish six proposed field and global operation declarations, automatic field behavior, fixed global search targets, scoped named filters, Closure or invokable-class global filters and order presets, nested nullable typed slot projections, and one requested state with exclusive field or preset ordering. Plan deterministic page-size retention, strict source-preserving global filter transforms and enum binding, optional audience-aware Resources, scoped committed `DataStore` updates, private channels with customizable authorization and explicit public opt-in, replacement-only Echo listeners, bounded request races, and disabled-by-default frontend polling. Preserve the existing task links and add a dedicated live-update phase. Document official table-library evidence, scoped criteria preservation, explicit additive sort intent and term limits, bounded offset-page preservation, atomic history restoration, explicit source-default reset, and latest-requested reload and polling semantics. Plan default-web guard authentication, optional Laravel Gate and policy binding, explicit public access, access-loss cleanup, and aligned private-channel authorization. Require concrete PHP enums for all closed backend domains, strict boundary conversion, enum-valued config and attribute parity, while retaining scalar wire values and validated application identifiers. Specify a source-bound `StoreDriver` for Collections, SQLite, MySQL, and PostgreSQL. Plan whole-request capability checks, a shared Eloquent pipeline, and a distinct `UnsupportedStoreOperation` for optional operations. Keep vector retrieval in phase 7 research. Define the raw JSON and safe numeric boundaries, access-error cleanup, typed field comparisons, sparse URL snapshots, clamped-page acknowledgments, and optional decoder props for the ready Vue slot. Specify recipient-safe nested Resources and guard-isolated channels for the live-update phase. The remaining search, filter, ordering, advanced paging, driver extension, and live-update APIs are proposals. The local offset listing slice is documented separately.
- Adopt contributor standards `1.1.0` in the documentation application, requiring supported public Front Awesome Web Awesome Vue components wherever they fit the documentation UI.
- Add a Filoquent guide for generic model PHPDoc, magic variant properties, selective missing-key regeneration, and middleware-attribute fallback. Identify these APIs as development previews, explain source-quality and persistence limits, and keep the published beta installation path intact. Preserve hyphenated keys and historical field renames, reject duplicate owner-field references, document recovery after table remapping or removal and PostgreSQL promotion isolation, and require migration of committed extended manifests before downgrade.
- Adopt the published Filoquent `1.0.0-beta.3` release in the documentation application, package metadata, installation guide, and overview. Document `filoquent:status` as a released command alongside the existing health audit, including connection probes, effective Redis parameters, current upload counters, read-only behavior, and exit codes.

## [1.2.0] - 2026-11-13

### Features

- **Publish Filoquent alpha 1 docs and installation flow** (`d7aa472`)
  Published the Filoquent alpha 1 documentation and updated the documented installation flow to match the newly published `1.0.0-alpha.1` release (Alpha status), including guidance to install from Packagist and derive installation commands from the locked version. Removed/avoided the prior local-checkout/source-preview prerequisite from the installation narrative and documentation. This includes updating doc metadata (version, stability, summaries/requirements text), rewording multiple UI pages/tests from “development preview/unpublished preview” to “alpha release,” and refreshing the installation section to use the Packagist-based command path instead of the previous preview/source workflow.

## [1.1.0] - 2026-11-13

### Features

- **add Filoquent documentation pages and preview guide** (`0670420`)
  Adds new Filoquent documentation coverage, including a dedicated Filoquent package, multiple new documentation page classes (index, installation, files, configuration, health, storage lifecycle/recovery, garbage collection, development, rename-owners), and a corresponding preview guide/command wiring. Documentation registration is extended so the Filoquent documentation package participates in package-based documentation generation, and page slugs are extended/organized to include the new Filoquent section. For preview installation, adds an installation command set for the `filoquent` package that configures the Composer repository path to `packages/filoquent` and then requires `artisan-toolbox/filoquent:1.x-dev`, enabling executable “preview” setup steps for users. Additionally, the release documentation notes include editorial/navigation ordering requirements for package lists (alphabetical by displayed title while preserving prerequisite order for guide content within packages). User impact: users gain new Filoquent docs and a working preview installation path; navigation/catalog ordering may change but backend behavior should remain unaffected. Compatibility/migration: no code/config/API removals are implied; however, consumers that rely on the exact documentation package set or navigation ordering may see additional generated catalog entries and different ordering consistent with the new authoring rules.

### Fixes

- **defer docs font history scroll position and wheel target** (`0e10bbb`)
  Updates the docs UI behavior for the font history/history browser so that scroll position is deferred and the wheel interaction targets the correct element. This stabilizes the documentation history browser checks mentioned in the broader release notes and reduces UI flakiness during interaction. User impact is limited to the documentation frontend: browsing font history should behave more predictably without unexpected jumps or misdirected scroll wheel input. Compatibility/migration: no backend or API changes; only affects the documentation UI behavior.

## Unreleased

### Added

- Add a dedicated Filoquent upload middleware guide with the published generator command, a complete cast example, native attributes, named variants, and temporary-file ownership. Preserve the existing file guide anchor and link configuration to the new task guide.

- Introduce optional Filoquent configuration before the first file example in the Installation guide, with its defaults, publishing command, and a link to the complete configuration reference.
- Document Filoquent beta 2's optional repeatable `#[File(...)]` model configuration, inheritance, explicit-cast precedence, validation, and middleware. Describe backed SQL state enums and unchanged persisted values without requiring a new migration. Keep the executable cast quickstart and optional native declaration examples aligned with the published beta 2 release.
- Document every Filoquent environment setting, its default, configuration-cache refresh, and published beta 2 availability. Remove the unused placeholder setting from the current configuration example and explain how to update older published files.
- Register Dapter as an unreleased preview with local installation, identity examples, development checks, and package artwork. Keep its catalog entry and navigation in alphabetical order, and use its published Font Awesome duotone identity.

- Document Filoquent's persistent missing-table groups, daily SQL-backed error reporting, and explicit rename, restoration, or permanent-removal resolution. Add a controlled model, column, and table renaming guide with reversible Laravel migrations and preserved file paths.

- Document Filoquent's read-only file health audit, coverage and recovery limits, maintenance logs, and background scheduling for health, collection, and retirement retries.

- Document Filoquent's optional Redis upload journal, reserved logical database setup, forward migration, bounded SQL consolidation, delayed pending cleanup, and recovery limits.

- Filoquent documentation with executable Eloquent file installation, middleware variants, storage lifecycle, bounded cleanup, delayed orphan reconciliation, fixed model-and-field directories, configuration, development, package artwork, search, and shared page metadata.

### Changed

- Promote Front Awesome to Beta across the package catalog, guides, component examples, and contributor records. Preserve Maintainer-managed version identifiers and historical release records.
- Document Filoquent's Beta status and published `1.0.0-beta.2` release. Install it from Packagist, derive installation commands from the locked version, and remove the local-checkout prerequisite.
- Document Filoquent's complete SQLite, MySQL, and PostgreSQL dependency matrix, native-engine test commands, disposable worker databases, and explicit SQLite fixture limits.
- Explain schema-qualified PostgreSQL ownership, blocked upgrades of older unqualified receipts, and bounded table-route rotation around blocked garbage-collection groups.

- Use Filoquent's published duotone kit icon in documentation navigation and compact package tags.

- Replace Filoquent path relocation guidance with creation-only paths and persistent manifest ownership after model, field, or configuration changes.

- Document typed Filoquent filename policies through the `FileNaming` enum and retain the existing naming precedence and stored metadata contract.

- Refresh compatible npm dependencies and Composer-delivered frontend copies.

### Fixed

- Stabilize documentation history browser checks by establishing the deferred-font reading position and directing wheel input to the visible article gutter.

- Clarify that Filoquent release checks run after Maintainer updates the source version and must not require the previous version number.
- Explain Filoquent's automatic single-process PHPStan analysis on Windows, shared Testbench bootstrap constraint, and unchanged analysis scope.
- Clarify Filoquent physical ownership keys, committed callback failures, unavailable local-volume retries, UTC cleanup timestamps, and compatibility-aware contributor checks.

- List packages alphabetically across the home page, documentation index, package chooser, and sidebar while preserving the prerequisite order of guides within each package.

## [1.0.0] - 2026-11-12

### Features

- **Add Front Awesome preferences and localization documentation** (`05a0cec`)
  Adds new documentation covering Front Awesome preferences and localization. This feature matters for users who need to configure Front Awesome behavior and support multiple languages/locales correctly. Compatibility impact is documentation-only, but it enables more complete configuration understanding and reduces guesswork when enabling localization features.

- **Verify interactive docs in CI and migrate documentation structure** (`6e4f4a3`)
  Introduces CI verification for interactive documentation and migrates the documentation structure. This increases confidence that interactive UI behavior in the docs works as intended across environments. User impact includes fewer regressions reaching users, and improved documentation reliability. Compatibility: may require developers/maintainers to adapt to the new doc structure conventions and CI expectations.

### Fixes

- **Stabilize deferred controls and fragment navigation in docs** (`29f4038`)
  Improves frontend documentation behavior by stabilizing deferred controls and fixing fragment navigation issues. This helps ensure that when users navigate to URL fragments (e.g., hash-based routes) or rely on deferred UI controls, the correct content reliably loads and renders instead of exhibiting timing/ordering glitches. User impact is reduced navigation flakiness and fewer mis-positioned or stale fragment views during documentation browsing.

- **Keep Mosaicast message fields usable on mobile** (`ed6d3ed`)
  Fixes mobile usability for Mosaicast message fields so that message input/interaction remains usable on small screens. This addresses layout/interaction problems that likely caused fields to become hard to read, overlap, or fail expected interaction patterns on mobile. User impact is improved accessibility and reliability of message entry on mobile devices.

- **Align package guides and secure Vitest 5 toolchain** (`dec80bc`)
  Corrects documentation for package guides and updates the setup to align with and secure the Vitest 5 toolchain. This helps prevent test-toolchain drift and inconsistent developer/CI behavior while keeping guides accurate. Compatibility impact is primarily for documentation accuracy and ensuring the project consistently uses the intended Vitest 5 version for tests.

### Documentation

- **Update preferences docs for refactoring and isolation** (`df35cdd`)
  Updates documentation on preferences to reflect recent refactoring and isolation work. The main value is reducing confusion: developers can rely on accurate guidance about how preferences should be configured and how isolated/refactored behavior is intended to work. User impact is improved correctness of how-to instructions and fewer implementation mistakes when configuring preferences.

### Tests

- **Preserve reading position during history navigation in docs** (`c9b505c`)
  Updates documentation tests to ensure reading position is preserved when users navigate browser history (back/forward) or otherwise move through navigation events. This matters because history navigation commonly causes scroll/reader state resets; the test change locks in correct behavior so regressions are caught in CI. User impact is smoother “resume where I left off” reading across history traversal.

### Maintenance

- **Update docs ownership, standards, and Front Awesome pages** (`5854049`)
  Includes the changes introduced by commit 5854049: chore: update docs ownership, standards, and Front Awesome pages.

## Unreleased

- Cancel superseded fragment alignment on every navigation, including history visits back to the same URL.
- Wait for native accessible checkboxes before clicking their labels in application browser verification.
- Reserve the theme selector's final height during custom-element registration and wait for font layout before positioning documentation fragments.
- Preserve the browser history test's reading position during its Home click and verify departure through Inertia's public navigation event.
- Keep Mosaicast demonstration message fields readable on narrow screens by wrapping their action buttons. Verify native textbox geometry and text entry in the browser.
- Align the documentation toolchain with Vite Plus 1.6 and Vitest 5.1, restore Vue Test Utils 2.5, and fix its vulnerable formatting dependencies. Check moderate and higher npm advisories in CI.
- Require Front Awesome 1.0.0-alpha.2 and QZ Tray 1.4.0, and align feature availability with those releases and Maintainer 1.11.0. Keep the later Maintainer task-search feature marked as a development preview.

- Document equal viewport visibility and active-panel readiness for native and Vue component comparisons.
- Explain observable browser assertions for asynchronous wrapper initialization and delayed-loader regression coverage.
- Document the Playwright clipboard permissions required for real copy-button verification in Chromium headless shell.
- Explain registered-command analysis, complete CI matrix results, and validation of programmatic translation command options.

- Document translation exporter shutdown, including cancellation, process cleanup, and awaiting a programmatic Vite server before removing its working directory.

- Document the Front Awesome source preview's Laravel 13.36 minimum, the numeric JSON translation fix, and the upgrade required for earlier Laravel 13 applications.

- Document portable QZ Tray image fixtures and explicit native PHP decoding coverage for Windows without GD or Imagick.

- Document QZ Tray's Vite Plus 1.6 source-tooling requirements separately from compiled consumer compatibility, aligned Vitest packages, development-only CI dependencies, and image-width validation before decoding.

- Document build-host Node locale validation, full cached-page preference reconciliation, and nested authenticated PDF preview options. Keep public distribution checks separate from local Maintainer validation while the required QZ and Front Awesome APIs remain unpublished.

- Group Front Awesome appearance, language, timezone, and optional currency guides under Preferences. Adopt the public backend preference middleware and frontend service in the documentation application, demonstrate Inertia persistence and native Vue I18n formats, and link translation guides to language preference setup.

- Document wildcard locale discovery, ordered selector allowlists, availableLocales catalog compatibility, and the distinction between selectable languages and internal fallback catalogs.

- Document APP_FALLBACK_LOCALE as the default Front Awesome translation fallback.

- Demonstrate the simplified print workflow by default. Make confirmation between documents and the final report explicit options, and distinguish simulated missing submission responses from normal printing.

- Add optional Laravel-source Vue I18n localization guides, export and filter reference, HTML-language demonstration, and reactive printing guidance. Keep preview availability and native Portuguese translation limits explicit.

- Keep prose formatting outside the live print workspace so documentation list rules cannot inflate completed-job spacing. Demonstrate the compact review and summary layouts.

- Document the preview-first Front Awesome printing workspace, shared promise jobs, printer preferences, result states, and extension points as source-preview APIs. Add a reader-triggered demonstration using real PHP-generated ESC/POS, a two-page PDF, and ZPL previews with explicitly simulated submission.
- Document the optional Mike42-backed QZ Tray receipt writer and the adapter that renders a public print document without connecting to a printer. Keep setup prerequisites and learning order in the canonical page registry.

- Run the existing interactive documentation browser chain in CI against an isolated Laravel server with file sessions, after the production build and search checks. Keep the distribution lock prerequisite and all Maintainer checks.

- Clear stale clipboard feedback and ignore obsolete copy completions when a code example changes, while preserving copy focus. Preserve CRLF line endings in synchronized live demo source.
- Document rejection of sparse form-value arrays while preserving valid empty collections.

- Consolidate compound Web Awesome examples under their owner controls while retaining catalog discovery and historical anchors. Move Input and shared form binding guidance into Forms, with redirects from the former guide.
- Demonstrate two-way models, Inertia values and server errors, manual danger validation, collections and calendars through runnable examples with exact source. Expand Icon source, transformation and failure/recovery demos, and document supported named component models.

- Consolidate Button, Button Group, Page and Icon references in their category sections, preserving integration content, historical anchors and permanent legacy redirects.
- Use public Page as the base of documentation, home and sign-in layouts. Keep the existing reading/navigation contracts, native skip navigation and consistently sized header controls.
- Preserve direct and Inertia fragment destinations after native element initialization while retaining history scroll restoration.
- Tighten component status spacing, distinguish Page demo regions, fix programmatic Tooltip dismissal and restore Skeleton indicators. Add reader-controlled pulse/sheen effects and real browser regressions.

- Keep programmatically opened Popover demos visible by stopping the opening click before native outside-click dismissal. Synchronize the displayed source with all 90 live catalog demos, including the original wrappers.

- Consume public Front Awesome controls for editorial callouts, code copying, appearance selection, package identity labels, official icons, sign-in forms and interactive demo actions. Preserve existing domain ownership, routing, theme cookies and native controls where integration constraints require them.
- Fix sign-in step focus after processing completes. Add a compiler-based application usage inventory and desktop/mobile, light/dark browser checks for real clipboard behavior, theme persistence, Core controls, source presentation and isolated sign-in workflows.

- Place all catalog demos in one discreet responsive frame with measured width, presets, pointer/keyboard resizing, and deferred source highlighting. Preserve natural control geometry and fix Rating pointer selection/output. Add real local browser verification for every frame.

- Add working Vue examples and source snippets for all 90 Web Awesome 3.14 Core and Pro wrappers, with preview and licensing requirements, shared catalog destinations, and local reader-controlled media fixtures.
- Document the shared Tailwind host reset policy and wrapper verification requirements, including native comparisons without Preflight and interactive states.
- Install the licensed Pro runtime for reproducible documentation examples while keeping credentials in the configured environment.

## [1.0.0-beta.2] - 2026-11-07

### Features

- **defer highlighting and document brand logo generation** (`3779ea8`)
  Updated documentation to match the new deferred code highlighting and branding/logo generation behavior:
- Code examples now defer syntax highlighting until the example’s figure first intersects the viewport (with a 200px vertical margin). This preserves immediate plain text/copying, native disclosures/search content, and avoids importing highlighters (with no loading indicator) until the reader reaches the content.
- Highlighting behavior is designed to be resilient across scroll away/back, preserving admitted tokens/results and protecting against stale results when the source or language changes.
- DemoFrame behavior was documented: code examples remain mounted inside native `<details>` and start with `highlightEnabled=false`; highlighting is permanently enabled only after the reader opens “View the running source,” with reopening retaining completed tokens and preserving native disclosure interactions.
- Added guidance that `highlightEnabled` defaults to `true` for ordinary pages and should be controlled via the shared disclosure component rather than per-page switches; also notes that browsers without Intersection Observer may eagerly highlight eligible examples.
- Expanded/added documentation around brand wordmarks: `scripts/build-brand-logos.mjs` generates transparent, responsive WebP brand wordmark variants (widths 192/384/576) and associated theme metadata under `resources/js/assets/brand/`.
- Documented the intended rendering approach using the `BrandLogo` component with a single responsive image (`srcset`/`sizes`) rather than CSS-hidden dual wordmarks or multiple theme controllers.
- Documented how Vite outputs fingerprinted WebP assets to `public/build/assets` using `?no-inline`, and that immutable caching is compatible with these fingerprinted outputs.
- Documented the related build/generation workflow (including how `ignore-scripts=true` skips npm lifecycle hooks but generation can still be run explicitly) and warned that `dev`/`build` should fail if generation fails, with guidance to rerun the appropriate commands.

User impact: readers get better initial content accessibility/performance (immediate non-highlighted text/copy; less upfront work), and operators/developers get clearer instructions to reliably generate and serve responsive brand logos and apply correct caching/rendering patterns.

Compatibility/migration: ensure any custom disclosure/components follow the documented `highlightEnabled` control flow, and switch brand wordmark rendering to `BrandLogo`/responsive `srcset` usage rather than older per-page/per-theme hidden-wordmark patterns.

## [1.0.0-beta.1] - 2026-11-06

### Maintenance

- **Add AI standards and documentation skills** (`3c4140e`)
  Introduces new contributor “skill” documentation and supporting standards for Artisan Toolbox’s AI/agent tooling. Adds documentation-writing and documentation page-pattern guides under `.agents/skills/atb-documentation/` (including audience selection, Diataxis/page-pattern selection, preserving public contracts/links, verifying examples against APIs/behavior, dependency boundary guidance, navigation component coordination, and migration handling). Adds a package-development workflow standard under `.agents/skills/atb-package-development/` for implementing/fixing/reviewing Laravel packages, emphasizing contract preservation, regression testing, consumer adoption guidance, and release evidence. Adds corresponding AI-side skill documentation under `.ai/skills/` and adds new standards lock/sync tooling via `.ai/standards.lock.json` and `.ai/sync.mjs` so the AI can verify/pin expected file contents and safely synchronize managed standards bundles. Updates tooling expectations that consume these standards (primarily affecting contributor/CI automation). User-facing runtime behavior is not changed by this commit; the impact is on documentation authoring/review processes and any automation that enforces these standards.

## [Unreleased]

- Run the documentation CI on PHP 8.5 and 8.6 with the Maintainer 1.14.4 setup action.

- Document Core's Maintainer 1.14.2 root action, strict checks, and per-commit release gate. Give the Core overview a runnable conditional-array example.
- Document the shared Larastan minimum and the compatible Pest Type Coverage requirements for Filoquent, Front Awesome, and Permit.

- Reject valueless maintenance scope options and explicit reader connection selectors in Filoquent commands to prevent unintended scans or cleanup against stale replicas.

- Reseal shared contributor standards as 1.0.6 after synchronizer formatting changed the bundle fingerprint. Synchronize the documentation application's installed manifest and lock, and update the installation and release examples.

- Configure frontend formatting with 100-column lines, closing brackets on the last attribute line, and a generated Ziggy file exclusion. Retain Tailwind sorting through the installed formatter's `stylesheet` option.

- Clarify that Page layout options are optional, including when registering the wrapper with the Vue Options API.

- Mark the Front Awesome `Page` wrapper as implemented in the Layout catalog, document its preview imports and native region behavior, and group its existing guide under Layout without changing its URL.

- Wrap long documentation breadcrumbs without horizontal scrolling. Keep separators with their destinations and preserve complete labels and keyboard-accessible ancestor links.

- Organize Front Awesome documentation into nested Web Awesome, Vue integration, appearance, and toast sections while preserving existing guide URLs and anchors. Add a categorized wrapper catalog with compact status tags, linked Popover information, basic examples, upstream references, and searchable implementation states. Keep larger group cards on the catalog overview. Use one native public Button per component to open Popover information and example links, and document the new public Tag, Tooltip, and Popover wrappers.

- Document the Front Awesome Icon preview with public imports, native Web Awesome attributes and accessibility, application-owned styling, upstream-derived props, and typed native load events. Register its guide after Input without changing the site icon integration.

- Make `docs` the only documentation source and application. Retire `docs_old` synchronization and legacy-checkout completion requirements in workspace guidance, the public policy, and shared contributor standards 1.0.5. Keep historical migration records and self-contained content coverage.

- Document Front Awesome's commented status and neutral branding ramps, physical Tailwind palette ownership, and the optional PrimeVue preset's color mappings, including Aura's orange and yellow warning groups.

- Rename the Front Awesome preview color-mode API to `Appearance`, `AppearancePreference`, the `appearance: true` plugin option, and the `appearance` slot property. Update examples, contributor guidance, and the migration from the removed `Theme` component and preference names. Preference values, actions, persistence, and lifecycle behavior remain unchanged.

- Document the dedicated Front Awesome `components/WebAwesome` exports and the retained component import paths.

- Document the Front Awesome Input preview with exclusive Vue and Inertia bindings, nested array fields, server errors, and native Web Awesome behavior. Add its registered guide after buttons and restore the overview's short installation command.

- Defer code highlighting until examples approach the viewport and demo sources are first opened. Preserve immediate plain text, copying, native disclosures, and search content without per-page configuration.
- Generate responsive WebP wordmarks through the normal build and render one theme-selected header image. Improve shared version-badge contrast and defer the Font Awesome kit. Add a scoped immutable-cache recipe for fingerprinted build assets while preserving security and font/SVG CORS headers.

- Document platform-specific Maintainer task search tests. Exercise fallback prompts on every platform and native keyboard and viewport behavior on macOS and Linux.

- Explain the first unmet prerequisite for queued demos without starting a connection or job. Document Nginx policy requirements for Horizon and WebAssembly, and the Laravel fallback needed by dynamic robots discovery.

- Document name and description search, keyboard selection, and the taller adaptive list in Maintainer's interactive `deploy:run` selector.

- Install the published Front Awesome `1.0.0-alpha.1` preview and public distributions of all documented packages through portable Composer and npm locks. Remove the required workspace checkout from Front Awesome installation instructions.
- Add a dependency-free distribution check before Composer installation in CI. Reject local lock locations without changing development aliases and document clean consumer verification.

- Run Horizon as the documentation server's only PM2 process and use the external WSS Software Reverb application for broadcasts. Apply PM2 after publication, allow graceful worker shutdown, and document private environment placeholders and separate scheduler ownership.
- Require complete backend Reverb credentials before accepting queued demos. Preserve early broadcast completion and isolate late request callbacks from newer demonstration runs.

- Add a versioned Deployer task that builds and verifies the documentation search index in the candidate release. Run it explicitly before migrations, process configuration, and publication, stopping deployment on either command failure.

- Add an interactive Core conditional-array example that executes the installed PHP helper. Show conditional nested fields, closure evaluation, retained falsy values, and preserved numeric keys with user-controlled requests, reset, and the actual running source.

- Derive the sitemap, visible breadcrumbs, and breadcrumb JSON-LD from registered documentation pages. Add Laravel Head site and page schemas, dynamic robots discovery, and noindex response headers for internal endpoints. Document maintenance and post-publication rendering checks with Vue SSR disabled.

- Use the published Pest, Inertia, and six package kit identities through the shared icon component, including duotone menu and guide tags. Add icons to every footer destination and isolate Font Awesome SVG replacement from Vue updates.
- Install Fontaine through Laravel Vite's native optimized font fallback and share its generated Instrument Sans stack with Tailwind and Web Awesome.

- Split QZ Tray's long overview into a short preview-first introduction and eight task guides, preserving historical overview anchors and technical content coverage.
- Generate installation instructions from locked dependency versions through one shared catalog, Vue component, and search adapter. Add the documented optional Echo Vue and PrimeVue dependencies to the documentation lock and prevent stale authored registry installs.
- Clarify Core's focused helpers, Maintainer's maintenance role, Mosaicast's session broadcasting and Front Awesome integration, and manual PM2 namespace migration. Add compact package glyphs for Font Awesome, icons at every navigation depth, denser desktop navigation, and dark native code scrollbars in both themes.

- Normalize both local Composer version aliases only in package displays, add package repository links to overview specifications and guide tags, and use Font Awesome throughout application controls. Link the landing page's tools to their official sites and prepare Inertia and Pest marks for kit upload.
- Highlight shared source and terminal examples with lazy Shiki grammars, an explicit language toolbar, and Tailwind token colors while preserving exact source, accessible copying, and search extraction.

### Changed

- Integrate the existing Font Awesome kit through WA's native kit attribute and one shared SiteIcon component. Add themed icons to navigation groups, search, code-copy controls, callouts, outlines, and supporting links while preserving labels and excluding decorative glyphs from search.
- Replace the unused Wayfinder packages and Vite generator with Ziggy's native Laravel JSON configuration and public Vue/JavaScript APIs. Generate login and account URLs by route name, preserve request methods, and support QZ Tray's direct route imports without a second configuration or generated route files.
- Add local server-side documentation search with a shared accessible dialog, ranked section links, code and table content, and a single deploy-time indexing command. Derive the corpus from the existing page registry and Vue sources, validate freshness, and publish the SQLite FTS5 artifact atomically without another service or Vue SSR.
- Show one "Documented version" value from the installed Composer package on overviews, guide tags, and cards. Normalize the artificial `1.999.999` version to `1.x-dev` dynamically without changing locked versions.
- Add versioned Artisan Toolbox documentation and package development skills, a dependency-free synchronizer with explicit version pins and drift checks, and a CI check. Install the shared standards in the documentation repository as the first consumer.
- Document package usage skill authoring, Composer distribution, Boost installation and refresh, consumer verification, and same-task maintenance of skills, guides, tests, and changelogs.
- Give every package a dedicated installation journey with prerequisites, backend-before-frontend setup, a first working example, and an expected result. Order guide menus by learning prerequisites and cover that order with request tests.
- Keep full package specifications on overviews and show compact tags on guides. Report actual Composer installation versions and identify local development branches separately from documented compatibility.
- Install all documented packages explicitly and consume QZ Tray's frontend from Composer. Check compatible updates of the main PHP and frontend dependencies, and replace the artificial Maintainer version with `1.x-dev`.
- Add real Mosaicast response demonstrations comparing native Laravel dispatch plus manual Inertia props with package listener delivery, including event objects and multiple event types. Share controlled demo frames, source views, actions, and cleanup.
- Install Horizon and Reverb, isolate demo jobs on their own worker queue, restrict job submission and monitoring to verified staff, and schedule Horizon metrics. Document the service prerequisites without starting or configuring deployed services.
- Strengthen workspace, documentation, and Mosaicast agent instructions with beginner journeys, dependency refreshes, public API reuse, documentation standards, and root-cause fixes without workarounds.
- Add an automatic, nested "On this page" outline with active-section tracking, native deep links, a desktop rail, and a mobile disclosure. Add clear navigation from documentation back to the landing page.
- Keep the mobile package menu in the viewport when opened from a deep guide section, with Escape dismissal and focus restoration.
- Complete the six-package and community-content migration with 52 registered documentation pages, preserved examples and anchors, source links, enum-bound legacy redirects, and standalone frontend fixtures.
- Replace the starter landing page with a responsive package catalog and shared public header and footer.
- Consume Front Awesome's quick-style preview through its public Composer and frontend entries, with a published application branding file, shared red palette, fonts, dimensions, shadows, and synchronized light and dark themes.
- Keep the active nested navigation destination visible without moving document scroll or keyboard focus.
- Require Node.js 24.11 or newer and align CI with Node.js 24. Document the local Front Awesome and Maintainer publication prerequisites for standalone installation.
- Align the application PHP requirement and managed README badge with the installed packages' PHP 8.5 minimum, including production.
- Open external web links in a new tab with `noopener noreferrer` through the shared documentation link component, preserving internal Inertia navigation and native email and telephone links.
- Standardize workspace contact metadata on `contact@atb.dev.br` and documentation references on `https://atb.dev.br`, with a repeatable source check and unchanged dependency versions.
- Migrate the complete Maintainer Versioning section with visible guide titles, local navigation, exact legacy redirects, and explicit availability guidance for the pending-push preview.
- Migrate Maintainer's complete Configuration section, including reference, template publishing, and SSH identity guides, with local navigation and exact legacy redirects.
- Share package guide headers that keep each guide title visible, and clarify application publication keys, SSH helper fallback, and Deployer authentication without a stored Maintainer identity.
- Refine the nested documentation sidebar with more label space, compact indentation, distinct package sections, and a quieter current-page marker in both themes.
- Group documentation navigation by registered slug hierarchy, with collapsible package and guide sections, automatic opening of the active branch, and separate page links and disclosure controls on desktop and mobile.

## [1.0.0-alpha.3] - 2026-11-05

### Build

- **Add PM2 config for Reverb process** (`d9ada2d`)
  Introduces a new PM2 ecosystem configuration file (`pm2.config.cjs`) that defines a `Reverb` process. The `Reverb` process runs the PHP `artisan` command with `reverb:start` using the `php` interpreter, sets the working directory to `/var/www/atb/current`, and uses `instances: 1` with `autorestart: true` and `max_memory_restart: '1G'` to improve runtime resilience. This matters for deployments using PM2 because it provides a standardized way to start and supervise the Reverb queue/server component. Compatibility impact is limited to environments adopting/using PM2 with this config; no code behavior is changed outside of the addition of the process definition.

## [1.0.0-alpha.2] - 2026-11-05

### Maintenance

- **Update example environment configuration** (`0ff8848`)
  Updates `.env.example` to reflect a production-oriented setup with different infrastructure services. Key changes include switching app metadata and runtime configuration (e.g., `APP_NAME` from "Laravel" to "Artisan Toolbox", `APP_ENV` from `local` to `production`, `APP_DEBUG` from `true` to `false`, and `APP_URL` from `http://localhost:8000` to `https://atb.dev.br`). Logging is adjusted to use daily rotation for `LOG_STACK` (while keeping `LOG_LEVEL=debug`). Queue/cache backends are changed from database to Redis (`QUEUE_CONNECTION=redis`, `CACHE_STORE=redis`), and mail configuration is switched from log-based delivery to SMTP using AWS SES (`MAIL_MAILER=smtp` with host `email-smtp.us-east-1.amazonaws.com` and port `465`). The example also updates `MAIL_FROM_ADDRESS` to `noreply@atb.dev.br` while preserving `MAIL_FROM_NAME` as `${APP_NAME}`.

Why it matters / user impact: developers using `.env.example` as a starting point will now run with production-like defaults and will be expected to provide/configure Redis and AWS SES SMTP details (whereas the previous example leaned on local/database-backed queues/caches and mail logging). This can affect local development and deployments that assumed database-backed queue/cache behavior and mail logging—those setups will need migration of environment variables and provision of the new external dependencies.

Compatibility / migration notes: if you previously used the example env for local development, you may need to override these values to restore database-backed queue/cache and `MAIL_MAILER=log` (or otherwise ensure Redis and AWS SES SMTP are reachable). Debugging behavior changes due to `APP_DEBUG=false` in the example.

## [1.0.0-alpha.1] - 2026-11-05

### Features

- **Add staff-only email-code login and restrict app routes** (`a25c6bf`)
  Implements a staff-only email-code login flow and changes routing access so only authorized staff can reach protected application routes. This is a behavior/security change that affects how users authenticate and which areas of the app they can access. Users who previously used non-staff accounts (or relied on broader route access) will no longer be able to reach the restricted routes; staff must use the email-code mechanism. Compatibility/migration: ensure staff accounts are provisioned/configured to pass the new staff-only checks and that any client-side expectations about accessible routes are updated accordingly.

- **Add mosaicast() helper for simplified event dispatch** (`7fbe802`)
  Introduces a `mosaicast()` helper to simplify event dispatch patterns. This is functional new code that likely reduces boilerplate for firing events across the Mosaicast system. User impact: developers gain a more convenient API for event dispatch; existing functionality should remain compatible unless there are naming conflicts (not indicated). Compatibility: no migration described—adopt the helper where appropriate without removing older mechanisms.

- **Add multi-domain Inertia guide and concurrency-safe deployment script** (`80e829e`)
  Adds guidance for multi-domain Inertia setups and introduces a concurrency-safe deployment script to reduce race conditions during deployments. User impact: helps teams configure Inertia across multiple domains correctly and improves deployment reliability. Compatibility/migration: deployment process should be updated to use the new script; ensure domain and Inertia settings follow the documented patterns.

### Fixes

- **Make share image deterministic with integer alpha blending** (`a8beff7`)
  Adjusts share-image generation to use integer alpha blending so the resulting rendered output is deterministic. This matters for reproducibility (e.g., consistent hashes in tests, stable CDN artifacts, and predictable social/share previews). User impact: share image content/appearance may change slightly to eliminate rounding/float nondeterminism; however, it should remain visually equivalent while becoming stable across environments. Compatibility: no API/migration changes are described; effects are limited to share-image generation outputs.

- **Disable system font lookup in QZ Tray PDF preview** (`71c7833`)
  Disables system font lookup in the QZ Tray PDF preview to avoid missing font warnings and to ensure bundled fonts are used. User impact: improves print/preview reliability and reduces noisy warnings; actual preview output should be more consistent across environments where fonts may be missing. Compatibility: should be transparent to users, but environments must rely on the bundled fonts as intended.

- **Add parallel execution configuration for Pest and update documentation** (`8d387ac`)
  Configures Pest to run tests in parallel and updates related documentation. This improves CI/local test performance and developer feedback speed. User impact: faster test runs; potential for surfacing data race/flakiness earlier. Compatibility: ensure tests are parallel-safe (shared state, database cleanup, static/global variables). Documentation helps indicate how to run/configure parallel execution.

### Documentation

- **Initialize new documentation** (`f503bec`)
  Adds an initial documentation foundation for the project. This provides baseline written guidance for how to use/develop the application and lays the groundwork for future organization and updates. User impact: improves discoverability of project knowledge but does not change runtime behavior. Compatibility: no migration needed.

- **Organize guides and document Vue components** (`bb3e123`)
  Reorganizes front-end documentation guides and adds documentation for Vue components. This helps developers understand the component library’s purpose and usage patterns, and makes it easier to navigate existing content. User impact: reduced onboarding friction for contributors working on the Vue/Inertia UI layer; no runtime/API behavior changes.

- **Refresh package guides and site navigation** (`8b280bc`)
  Updates package guides and the documentation site navigation structure. This improves how users find relevant pages and keeps guides aligned with current repository organization and package taxonomy. User impact: documentation-only; no code behavior changes.

- **Explain Maintainer PHAR validation** (`02b6801`)
  Adds documentation explaining how Maintainer PHAR validation works and what users/contributors should expect when validating/using the Maintainer PHAR artifact. This matters for security/trust and for correct setup of the maintainer tooling. User impact: clarifies verification steps, reducing risk of misuse; no runtime changes.

- **Improve documentation** (`e2bd291`)
  Applies general improvements to documentation content. While not specified in detail, this commit represents iterative documentation refinement (clarity, completeness, or correctness). User impact: documentation-only; no migration/runtime impact.

- **Update QZ Tray and Mosaicast docs with branch and CI details** (`8a689ec`)
  Updates QZ Tray and Mosaicast documentation to include branch and CI-related information. This helps contributors align local development/testing practices with the repository’s active branches and automated checks. User impact: documentation-only; no runtime/API changes.

- **Refine QZ Tray documentation for Composer-distributed frontend** (`a62c591`)
  Refines QZ Tray documentation to reflect how the frontend is distributed via Composer. This matters for installation and contributor instructions—users need accurate guidance on where assets come from and how to build/run them. User impact: reduces setup errors when using Composer-based distribution; documentation-only.

- **Add QZ Tray Connector documentation** (`b667f13`)
  Adds documentation for the QZ Tray Connector. This provides implementation/usage guidance for integrating connector functionality into the app. User impact: documentation-only; helps developers implement features correctly without changing the runtime code.

- **Add Mosaicast delivery guides and improve Core documentation references** (`a890e46`)
  Adds Mosaicast delivery guides and improves references from Core documentation to relevant sections. This helps users follow end-to-end guidance for message/event delivery and understand how Core concepts relate. User impact: documentation-only; no runtime behavior changes.

- **Add Mosaicast and Conditional Arrays documentation** (`ab7bfca`)
  Adds documentation covering Mosaicast and Conditional Arrays features. This clarifies intended behavior and usage for conditional rendering/logic patterns and event delivery concepts. User impact: documentation-only; improves contributor/user understanding without changing APIs.

- **Remove Axora documentation from the docs folder** (`a6418bf`)
  Removes Axora documentation from the documentation directory. User impact: documentation content becomes unavailable; contributors/users seeking Axora info should use an alternative location or updated docs (if any). Compatibility: documentation-only, but users relying on the removed pages may need to migrate to new documentation paths.

- **Add comprehensive Axora documentation** (`1a707c6`)
  Adds comprehensive documentation for Axora. This likely restores/expands coverage previously removed or missing. User impact: improves guidance and understanding; documentation-only. Compatibility: none for runtime—users should navigate to the new/updated Axora docs location.

- **Refine environment variable behavior and clarify delegation in Maintainer docs** (`780ff9d`)
  Refines explanations about environment variable behavior and clarifies delegation concepts within Maintainer documentation. User impact: reduces confusion when configuring the maintainer tooling and running release/quality workflows. Compatibility: documentation-only; no runtime/API changes.

- **Add deployment, versioning, and configuration documentation for Maintainer** (`3e30352`)
  Adds Maintainer documentation covering deployment, versioning, and configuration. This is important for consistent release/deployment practices and for correct configuration of maintainer-driven tooling. User impact: documentation-only; helps maintainers avoid incorrect settings. Compatibility: none.

- **Update documentation formatting and badge** (`2d77b81`)
  Adjusts documentation formatting (including badge updates) and fixes code formatting issues. User impact: documentation readability and correctness improvements; no runtime behavior changes.

- **Document translated model attributes in Core package** (`d35f621`)
  Documents translated model attributes for the Core package. This helps developers understand how translation/attribute mapping works and how to use those capabilities correctly. User impact: documentation-only; reduces implementation mistakes.

- **Update Maintainer documentation for 1.0 stable release** (`6e11aa1`)
  Updates Maintainer documentation to align with the 1.0 stable release guidance. This matters for contributors/maintainers as tool behavior, recommended workflows, or assumptions may change at the 1.0 milestone. User impact: clearer, correct operational instructions; documentation-only.

- **Update README and documentation links for clarity** (`788418e`)
  Updates README content and documentation links to improve clarity and navigation. User impact: easier onboarding and fewer dead/unclear links; documentation-only.

- **Add centralized documentation site structure and deployment configuration** (`29afffb`)
  Introduces a centralized documentation site (including initial structure, branding assets, documentation content, versioning policy, and deployment configuration). This is a documentation/infrastructure change that improves how users access and maintain project docs. User impact: better documentation experience and a clearer publication process; no runtime behavior changes.

### Refactoring

- **Enforce strict schema validation for changelog generation** (`52c449f`)
  Enforces strict schema validation during Maintainer release changelog generation. This matters because it prevents malformed/invalid changelog inputs from producing broken release notes and catches issues earlier in the release process. User impact: primarily affects maintainers/release pipeline; end users benefit indirectly via more reliable release documentation. Compatibility/migration: release tooling/input format must conform to the validated schema; any existing changelog generation inputs that were previously tolerated must be updated.

### Build

- **Expand CI test workflow with deps, assets, and quality gates** (`bd6e4ee`)
  Enhances the GitHub Actions test workflow to install additional dependencies and assets and to enforce stricter quality gates. The functional goal is to ensure CI more closely matches the project’s real build/test requirements by installing toolchains (PHP/Node with extensions), running composer and frontend install/build steps, and adding validation/quality checks. User impact: primarily reliability—developers get faster/earlier feedback in CI and fewer “works on my machine” discrepancies. Compatibility/migration: none for end users, but contributors should ensure required secrets/dependencies are available for the workflow (e.g., any npm token usage) and that local environment preparation aligns with CI.

## Unreleased

### Added

- Migrate the complete Maintainer fixes and CI checks guide to `/docs/maintainer/ci/quality`, with reusable accessible tables, smaller Vue sections, and an exact legacy redirect.
- Migrate the Maintainer Code Quality overview to `/docs/maintainer/ci` using shared documentation components and an exact legacy redirect.
- Add staff-only email-code login, session invalidation on logout, and an authenticated Log Viewer at `/logs`. Replace starter password, dashboard, and settings routes with the restricted access flow.
- Add the application's `ArtisanToolbox` version identity and Maintainer-managed README header, with an isolated CLI regression test for discovery, header synchronization, and repeated execution.
- Install published Maintainer 1.10, Rector, and Laravel Rector rules as development tooling, with a non-interactive Maintainer quality gate and separate Rector dry-run CI check.
- Add a public Inertia documentation catalog and the complete Maintainer 1.10 overview.
- Add reusable Vue components for page headers, specifications, requirements, prose, package cards, links, and code examples.
- Add responsive navigation, theme selection, clipboard feedback, and source references.
- Add Laravel Head metadata and reproducible branding, favicon, installation icon, and share-image generation.
- Document the migration sequence, authoring workflow, asset ownership, and decisions.
- Add Pest request coverage and Vite Plus component and icon-generation tests.

### Changed

- Link documentation footers to the corresponding Vue source files in the published `1.x` repository.
- Restrict staff access to `atb.dev.br`, including pending code challenges and log authorization.
- Generate the share image with integer alpha flattening after resizing to avoid native floating-point rounding differences between macOS and Linux. Keep exact artifact checks with compact filename and SHA-256 diagnostics.
- Configure the scoped Web Awesome Pro registry with environment-based authentication and install local file dependencies as packages while keeping dependency scripts disabled.
- Use the `1.x` branch for documentation development, GitHub source links, and push-triggered tests. Install locked dependencies in CI, isolate test services, and run Rector and Maintainer as explicit steps.
- Replace documentation array registries with immutable page and package definitions, a string-backed page enum with implicit 404 handling, and dedicated frontend resources.
- Generate canonical and social URLs from `APP_URL` and Laravel's named routes instead of a separate documentation origin.
- Require a package capability check before implementing documentation features, including Front Awesome's existing theme integration.
- Disable Inertia SSR in development and production and remove the SSR build script.
- Group browser icons and the web manifest under `public/favicons/`.
- Keep existing package destinations until each replacement is available.

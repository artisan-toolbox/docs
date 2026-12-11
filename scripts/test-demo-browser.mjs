import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import catalog from '../resources/js/components/docs/front-awesome/catalog/components.json' with { type: 'json' };

const base = new URL(process.env.DOCS_BASE_URL ?? 'https://atb.test');
assert(
    base.hostname.endsWith('.test') || ['localhost', '127.0.0.1'].includes(base.hostname),
    'Use a local documentation application for browser verification.',
);
const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROMIUM_EXECUTABLE,
});
const context = await browser.newContext({
    locale: 'en-US',
    viewport: { width: 1440, height: 1000 },
    colorScheme: 'light',
});
context.setDefaultTimeout(30_000);
const page = await context.newPage();
if (process.env.DOCS_BROWSER_TRACE) {
    page.on('framenavigated', (frame) => {
        if (frame === page.mainFrame()) console.log(`Documentation browser route: ${frame.url()}`);
    });
}
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
await page.addInitScript(() => {
    window.docsInitialNavigation = false;
    document.addEventListener('inertia:navigate', (event) => {
        if (event.detail.type === 'initial') window.docsInitialNavigation = true;
    });
});
async function navigate(url) {
    await page.goto(url);
    await page.waitForFunction(() => window.docsInitialNavigation === true);
}
const artifacts = resolve(import.meta.dirname, '../storage/app/browser-verification');
await mkdir(artifacts, { recursive: true });
async function nativeTransition(host, event, action) {
    await Promise.all([
        host.evaluate(
            (element, name) =>
                new Promise((resolve, reject) => {
                    const timeout = setTimeout(() => {
                        element.removeEventListener(name, done);
                        reject(new Error(`Native ${name} did not complete.`));
                    }, 5000);
                    function done(event) {
                        if (event.target !== element) return;
                        clearTimeout(timeout);
                        element.removeEventListener(name, done);
                        resolve();
                    }
                    element.addEventListener(name, done);
                }),
            event,
        ),
        action(),
    ]);
}

let checked = 0;
let exportsChecked = 0;
let supplementalChecked = 0;
let iconWorkflows = 0;
let formWorkflows = 0;
let namedStateWorkflows = 0;
let responsiveFormLayouts = 0;
let ratingPointerSelections = 0;
let popoverWorkflows = 0;
let tooltipWorkflows = 0;
let skeletonWorkflows = 0;
let pageWorkflows = 0;
try {
    await navigate(new URL('/docs/front-awesome/shared-theme#style-a-scrollbar', base).href);
    await page.waitForURL('**/docs/front-awesome/scrollbar#style-a-scrollbar');
    await page.getByRole('heading', { name: 'Style a scrollbar', exact: true }).waitFor();
    for (const name of ['Light notifications', 'Dark notifications']) {
        const region = page.getByRole('region', { name });
        await region.locator('.os-scrollbar-vertical').waitFor({ state: 'attached' });
        await region.scrollIntoViewIfNeeded();
        await region.press('End');
        await page.waitForFunction((label) => {
            const panel = document.querySelector(`section[aria-label="${label}"]`);
            const lastItem = panel?.querySelector('li:last-child');
            return (
                panel?.scrollTop > 0 &&
                lastItem?.getBoundingClientRect().bottom <= panel.getBoundingClientRect().bottom
            );
        }, name);
    }
    const scrollbarFrame = page
        .locator('[data-demo-frame]')
        .filter({ hasText: 'Scrollbar settings' });
    if (!(await scrollbarFrame.locator('[data-scrollbar-preview-required]').count())) {
        const light = scrollbarFrame.getByRole('region', { name: 'Light notifications' });
        const dark = scrollbarFrame.getByRole('region', { name: 'Dark notifications' });
        const lightNode = await light.elementHandle();
        const thumb = '.os-scrollbar-vertical .os-scrollbar-handle';
        await light.locator(thumb).waitFor({ state: 'attached' });
        const initial = await light
            .locator(thumb)
            .evaluate((node) => getComputedStyle(node).backgroundColor);
        const scrollTop = await light.evaluate((node) => node.scrollTop);
        async function chooseScrollbarSetting(label, value) {
            const select = scrollbarFrame.locator(`wa-select[label="${label}"]`);
            await select.click();
            const option = select.locator(`wa-option[value="${value}"]`);
            await option.click();
            await option.waitFor({ state: 'hidden' });
        }
        await chooseScrollbarSetting('Thumb color', 'brand');
        for (const panel of [light, dark]) {
            await panel.locator('[class~="os-scrollbar-vertical"]').waitFor({ state: 'attached' });
            assert.equal(await panel.getAttribute('data-fa-scrollbar'), 'brand');
        }
        await page.waitForFunction(
            ({ selector, initial }) =>
                getComputedStyle(
                    document
                        .querySelector('[aria-label="Light notifications"]')
                        .querySelector(selector),
                ).backgroundColor !== initial,
            { selector: thumb, initial },
        );
        assert.equal(
            await lightNode.evaluate(
                (node, expectedTop) => node.isConnected && node.scrollTop === expectedTop,
                scrollTop,
            ),
            true,
        );

        await chooseScrollbarSetting('Auto-hide', 'scroll');
        await light
            .locator('.os-scrollbar-vertical.os-scrollbar-auto-hide-hidden')
            .waitFor({ state: 'attached' });
        await chooseScrollbarSetting('Auto-hide', 'never');
        await light
            .locator('.os-scrollbar-vertical.os-scrollbar-auto-hide-hidden')
            .waitFor({ state: 'detached' });

        await chooseScrollbarSetting('Track clicks', 'none');
        await light
            .locator('.os-scrollbar-vertical.os-scrollbar-track-interactive')
            .waitFor({ state: 'detached' });
        await chooseScrollbarSetting('Track clicks', 'page');
        await light
            .locator('.os-scrollbar-vertical.os-scrollbar-track-interactive')
            .waitFor({ state: 'attached' });
        await light.evaluate((node) => {
            node.scrollTop = 0;
        });
        const track = light.locator('.os-scrollbar-vertical .os-scrollbar-track');
        const bounds = await track.boundingBox();
        await track.click({ position: { x: bounds.width / 2, y: bounds.height - 5 } });
        await page.waitForFunction(
            () => document.querySelector('[aria-label="Light notifications"]').scrollTop > 0,
        );
    }

    const shadowDemo = page
        .locator('[data-demo-frame]')
        .filter({ hasText: 'Shadows on both scroll axes' });
    for (const [name, start, end] of [
        ['Vertical notifications', 'top', 'bottom'],
        ['Horizontal months', 'left', 'right'],
    ]) {
        const panel = await shadowDemo.getByRole('region', { name }).elementHandle();
        for (const [position, expected] of [
            [0, [0, 1]],
            [0.5, [1, 1]],
            [1, [1, 0]],
        ]) {
            await panel.evaluate(
                (region, { position, vertical }) => {
                    const range = vertical
                        ? region.scrollHeight - region.clientHeight
                        : region.scrollWidth - region.clientWidth;
                    if (range <= 0) throw new Error('The shadow demo must overflow');
                    region.scrollTo(
                        vertical ? 0 : range * position,
                        vertical ? range * position : 0,
                    );
                },
                { position, vertical: start === 'top' },
            );
            await page.waitForFunction(
                ({ panel, start, end, expected }) => {
                    const layer = panel.querySelector('.fa-scrollbar-shadows');
                    if (!layer) return false;
                    const styles = getComputedStyle(layer);
                    return [start, end].every(
                        (edge, index) =>
                            Number(styles.getPropertyValue(`--fa-shadow-${edge}`)) ===
                            expected[index],
                    );
                },
                { panel, start, end, expected },
            );
        }
    }

    for (const group of catalog.groups) {
        await navigate(
            new URL(`/docs/front-awesome/web-awesome/components/${group.id}`, base).href,
        );
        await page
            .getByRole('list', { name: 'Component wrapper status', exact: true })
            .waitFor({ state: 'visible' });
        for (const item of group.components) {
            const card = page.locator(`[data-component="${item.tag}"]`);
            assert.equal(await card.count(), 1, `${item.name} remains discoverable`);
            if (item.implementation.state !== 'implemented') continue;
            exportsChecked++;
            const owner = group.components.find(
                (entry) => entry.implementation.export === item.implementation.demoOwner,
            );
            assert.equal(
                await card.locator(`a[href="#${item.implementation.anchor}"]`).count(),
                1,
                `${item.name} links to its stable component section`,
            );
            assert.equal(
                await page.locator(`h2[id="${item.implementation.anchor}"]`).count(),
                1,
                `${item.name} retains its public anchor`,
            );
            if (owner !== item) {
                assert.equal(
                    await card.locator(`a[href="#${owner.implementation.anchor}"]`).count(),
                    1,
                    `${item.name} links to its owner example`,
                );
                assert.equal(
                    await page
                        .locator(
                            `section[aria-labelledby="${item.implementation.anchor}"] [data-demo-frame]`,
                        )
                        .count(),
                    0,
                    `${item.name} has no duplicate scenario`,
                );
            }
        }
        for (const item of group.components.filter(
            (item) =>
                item.implementation.state === 'implemented' &&
                item.implementation.demoOwner === item.implementation.export,
        )) {
            const frame = page.locator(`[data-catalog-demo="${item.implementation.export}"]`);
            await frame.waitFor({ state: 'visible' });
            assert.equal(await frame.count(), 1, `${item.name} has one shared frame`);
            const viewport = frame.locator('[data-demo-viewport]');
            const source = await frame
                .locator('details [data-code-language] pre code')
                .first()
                .textContent();
            assert(
                source.includes('@artisan-toolbox/front-awesome'),
                `${item.name} source uses public exports`,
            );
            await frame.getByRole('button', { name: 'Compact', exact: true }).click();
            assert.equal(
                await frame
                    .getByRole('button', { name: 'Compact', exact: true })
                    .getAttribute('aria-pressed'),
                'true',
            );
            const compact = await viewport.boundingBox();
            assert(
                compact.width > 0 && compact.width <= 321,
                `${item.name} supports the compact viewport`,
            );
            await frame.getByRole('button', { name: 'Full', exact: true }).click();
            assert.equal(
                await frame
                    .getByRole('button', { name: 'Full', exact: true })
                    .getAttribute('aria-pressed'),
                'true',
            );
            const full = await viewport.boundingBox();
            assert(full.width >= compact.width, `${item.name} restores the available width`);
            if (item.implementation.export === 'CodeHighlighter') {
                const code = frame.getByRole('region', { name: 'Launch button source' });
                await code.waitFor({ state: 'visible' });
                assert.equal(
                    await code.locator('code').textContent(),
                    '<wa-button variant="brand">Launch</wa-button>',
                );
            }
            if (item.implementation.export === 'Counter') {
                await frame.getByRole('button', { name: 'Start countdown' }).click();
                await frame.locator('wa-counter').waitFor({ state: 'visible' });
                await frame.getByText('Time is up.', { exact: true }).waitFor();
            }
            if (item.implementation.export === 'NumberTicker') {
                await frame.getByRole('button', { name: 'Count to €1,250' }).click();
                await frame.getByText('€1,250.00', { exact: true }).waitFor();
            }
            if (item.implementation.export === 'Include') {
                const include = viewport.locator('wa-include');
                const status = viewport.getByText('Local content loaded', { exact: true });
                const note = include.getByText('This note is outside the selected section.');
                assert.equal(await include.count(), 0);
                await viewport.getByRole('button', { name: 'Load selected section' }).click();
                await status.waitFor();
                await include.getByRole('heading', { name: 'Local package guide' }).waitFor();
                assert.equal(await note.count(), 0);
                await viewport.getByRole('button', { name: 'Load whole file' }).click();
                await note.waitFor();
                await viewport.getByRole('button', { name: 'Reset include' }).click();
                await include.waitFor({ state: 'detached' });
            }
            if (item.implementation.export === 'Lightbox') {
                const first = frame.getByRole('link', { name: 'Artisan Toolbox icon' });
                const second = frame.getByRole('link', { name: 'Artisan Toolbox social card' });
                const lightbox = frame.locator('wa-lightbox');
                const dialog = page.getByRole('dialog', { name: 'Artisan Toolbox artwork' });
                await first.click();
                await dialog.waitFor({ state: 'visible' });
                await page.keyboard.press('ArrowRight');
                await dialog
                    .getByRole('tab', { name: 'Go to slide 2 of 2', selected: true })
                    .waitFor();
                await nativeTransition(lightbox, 'wa-after-hide', () =>
                    page.keyboard.press('Escape'),
                );
                await dialog.waitFor({ state: 'hidden' });
                assert.equal(await second.evaluate((link) => link.matches(':focus')), true);
            }
            if (item.implementation.export === 'Select') {
                const select = frame.locator('wa-select');
                const search = select.locator('wa-input input');
                const selected = select.getByRole('option', { name: 'Salvador', exact: true });
                const result = select.getByRole('option', { name: 'São Paulo', exact: true });
                const output = frame.locator('[data-demo-viewport] output');
                const northeast = select.getByText('Northeast', { exact: true });
                const southeast = select.getByText('Southeast', { exact: true });
                const divider = select.locator('wa-divider:visible');

                await select.click();
                await northeast.waitFor({ state: 'visible' });
                await southeast.waitFor({ state: 'visible' });
                await divider.waitFor({ state: 'visible' });
                await select.locator('wa-input input:focus').waitFor({ state: 'visible' });
                assert.equal(await selected.getAttribute('aria-selected'), 'true');
                assert.notEqual(
                    await selected.evaluate((option) => getComputedStyle(option).backgroundColor),
                    await result.evaluate((option) => getComputedStyle(option).backgroundColor),
                    'The selected city stays highlighted while the search field has focus.',
                );
                await search.fill('Southeast');
                await select
                    .getByRole('status')
                    .filter({ hasText: 'No matching results' })
                    .waitFor();
                await northeast.waitFor({ state: 'hidden' });
                await southeast.waitFor({ state: 'hidden' });
                await divider.waitFor({ state: 'hidden' });
                await search.fill('Paulo');
                await result.waitFor({ state: 'visible' });
                await southeast.waitFor({ state: 'visible' });
                await northeast.waitFor({ state: 'hidden' });
                await divider.waitFor({ state: 'hidden' });
                await output.filter({ hasText: 'Selected city ID: 1 (number)' }).waitFor();
                await search.fill('');
                await northeast.waitFor({ state: 'visible' });
                await divider.waitFor({ state: 'visible' });
                await search.fill('sao');
                await result.waitFor({ state: 'visible' });
                await northeast.waitFor({ state: 'visible' });
                await southeast.waitFor({ state: 'visible' });
                await divider.waitFor({ state: 'visible' });
                assert.equal(
                    await select
                        .getByRole('option', { name: 'São Luís', exact: true })
                        .getAttribute('aria-disabled'),
                    'true',
                );
                await select.getByRole('option', { name: 'Salvador', exact: true }).waitFor({
                    state: 'hidden',
                });
                await search.press('ArrowDown');
                assert.equal(await result.evaluate((option) => option.matches(':focus')), true);
                await page.keyboard.press('Enter');
                await output.filter({ hasText: 'Selected city ID: 2 (number)' }).waitFor();
                await search.waitFor({ state: 'detached' });

                await frame
                    .getByRole('checkbox', { name: 'Match case and accents' })
                    .press('Space');
                await select.click();
                await search.fill('sao');
                await select
                    .getByRole('status')
                    .filter({ hasText: 'No matching results' })
                    .waitFor();
                await result.waitFor({ state: 'hidden' });
                await output.filter({ hasText: 'Selected city ID: 2 (number)' }).waitFor();
                await search.fill('São');
                await result.waitFor({ state: 'visible' });
                await search.press('Escape');
                await search.waitFor({ state: 'hidden' });
                formWorkflows++;
            }
            if (item.implementation.export === 'Option') {
                const select = frame.locator('wa-select');
                await select.click();
                assert.equal(
                    await select
                        .getByRole('option', { name: 'Flavored (unavailable)' })
                        .getAttribute('aria-disabled'),
                    'true',
                );
                await select.getByRole('option', { name: 'Sparkling', exact: true }).click();
                await frame
                    .locator('[data-demo-viewport] output')
                    .filter({ hasText: 'Selected water: sparkling' })
                    .waitFor();
                formWorkflows++;
            }
            if (item.implementation.export === 'Combobox') {
                const combobox = frame.locator('wa-combobox');
                const input = combobox.getByRole('combobox');
                const output = frame.locator('[data-demo-viewport] output');
                const foundations = combobox.getByText('Foundations', { exact: true });
                const frontend = combobox.getByText('Frontend', { exact: true });
                const divider = combobox.locator('wa-divider:visible');
                await input.press('ArrowDown');
                await foundations.waitFor({ state: 'visible' });
                await frontend.waitFor({ state: 'visible' });
                await divider.waitFor({ state: 'visible' });
                await input.fill('front');
                await frontend.waitFor({ state: 'visible' });
                await foundations.waitFor({ state: 'hidden' });
                await divider.waitFor({ state: 'hidden' });
                await output.filter({ hasText: 'Selected package: core' }).waitFor();
                await combobox.getByRole('option', { name: 'Front Awesome', exact: true }).click();
                await output.filter({ hasText: 'Selected package: front-awesome' }).waitFor();
                formWorkflows++;
            }
            if (item.implementation.export === 'Pagination') {
                await frame.getByRole('button', { name: 'Go to page five', exact: true }).click();
                await frame
                    .locator('[data-demo-viewport] output')
                    .filter({ hasText: 'Current page: 5' })
                    .waitFor();
                assert.equal(
                    await frame.locator('wa-pagination').evaluate((element) => element.page),
                    5,
                );
                await frame
                    .locator('wa-pagination')
                    .getByRole('button', { name: '4', exact: true })
                    .click();
                await frame
                    .locator('[data-demo-viewport] output')
                    .filter({ hasText: 'Current page: 4' })
                    .waitFor();
                namedStateWorkflows++;
            }
            if (item.implementation.export === 'TabGroup') {
                await frame.getByRole('button', { name: 'Open Usage tab', exact: true }).click();
                await frame
                    .locator('[data-demo-viewport] output')
                    .filter({ hasText: 'Active tab: usage' })
                    .waitFor();
                await frame.locator('wa-tab-panel[name="usage"]').waitFor({ state: 'visible' });
                await frame.locator('wa-tab[panel="install"]').click();
                await frame
                    .locator('[data-demo-viewport] output')
                    .filter({ hasText: 'Active tab: install' })
                    .waitFor();
                await frame.locator('wa-tab-panel[name="install"]').waitFor({ state: 'visible' });
                namedStateWorkflows++;
            }
            if (item.implementation.export === 'Stepper') {
                await frame.getByRole('button', { name: 'Go to Verify step', exact: true }).click();
                await frame
                    .locator('[data-demo-viewport] output')
                    .filter({ hasText: 'Active step: verify' })
                    .waitFor();
                assert.equal(
                    await frame.locator('wa-stepper').evaluate((element) => element.active),
                    'verify',
                );
                await frame.getByRole('button', { name: 'Previous', exact: true }).click();
                await frame
                    .locator('[data-demo-viewport] output')
                    .filter({ hasText: 'Active step: configure' })
                    .waitFor();
                await frame.getByRole('button', { name: 'Next', exact: true }).click();
                await frame
                    .locator('[data-demo-viewport] output')
                    .filter({ hasText: 'Active step: verify' })
                    .waitFor();
                namedStateWorkflows++;
            }
            if (item.implementation.export === 'Popover') {
                const panel = frame.getByText('Read the native Popover options.', { exact: true });
                const popover = frame.locator('wa-popover');
                await nativeTransition(popover, 'wa-after-show', () =>
                    frame.getByRole('button', { name: 'Show details', exact: true }).click(),
                );
                await panel.waitFor({ state: 'visible' });
                await frame.screenshot({ path: resolve(artifacts, 'popover-open.png') });
                await nativeTransition(popover, 'wa-after-hide', () =>
                    frame.getByRole('button', { name: 'Hide details', exact: true }).click(),
                );
                await panel.waitFor({ state: 'hidden' });
                const trigger = frame.getByRole('button', {
                    name: 'Component details',
                    exact: true,
                });
                await nativeTransition(popover, 'wa-after-show', () => trigger.press('Enter'));
                await panel.waitFor({ state: 'visible' });
                const reference = frame.getByRole('link', {
                    name: 'Web Awesome Popover reference',
                    exact: true,
                });
                if (!(await reference.evaluate((element) => document.activeElement === element)))
                    await page.keyboard.press('Tab');
                assert(
                    await reference.evaluate((element) => document.activeElement === element),
                    'Popover keyboard navigation reaches its reference link.',
                );
                await nativeTransition(popover, 'wa-after-hide', () =>
                    page.keyboard.press('Escape'),
                );
                await panel.waitFor({ state: 'hidden' });
                assert(
                    await trigger.evaluate(
                        (element) => element.getRootNode().activeElement === element,
                    ),
                    'Escape returns focus to the Popover trigger.',
                );
                popoverWorkflows++;
            }
            if (item.implementation.export === 'Page') {
                const shell = frame.locator('wa-page');
                await frame.getByRole('button', { name: 'Compact', exact: true }).click();
                await shell.locator('wa-drawer').waitFor({ state: 'attached' });
                await page.waitForFunction(
                    () =>
                        document
                            .querySelector('section[aria-labelledby="page"] wa-page')
                            ?.getAttribute('view') === 'mobile',
                );
                const drawer = shell.locator('wa-drawer');
                await nativeTransition(drawer, 'wa-after-show', () =>
                    frame.getByRole('button', { name: 'Menu', exact: true }).click(),
                );
                await frame
                    .getByText('Navigation region', { exact: true })
                    .waitFor({ state: 'visible' });
                await nativeTransition(drawer, 'wa-after-hide', () =>
                    page.keyboard.press('Escape'),
                );
                const mainWidth = await shell
                    .locator('[part="main"]')
                    .evaluate((element) => element.getBoundingClientRect().width);
                const shellWidth = await shell.evaluate(
                    (element) => element.getBoundingClientRect().width,
                );
                assert(
                    Math.abs(mainWidth - shellWidth) < 2,
                    'The compact Page content does not reserve a hidden navigation column.',
                );
                await frame.getByRole('button', { name: 'Full', exact: true }).click();
                await page.waitForFunction(
                    () =>
                        document
                            .querySelector('section[aria-labelledby="page"] wa-page')
                            ?.getAttribute('view') === 'desktop',
                );
                await frame.screenshot({ path: resolve(artifacts, 'page-regions.png') });
                pageWorkflows++;
            }
            if (item.implementation.export === 'Skeleton') {
                const skeletons = frame.locator('wa-skeleton');
                const indicator = skeletons.first().locator('[part="indicator"]');
                const dimensions = await indicator.boundingBox();
                assert(
                    dimensions?.height >= 16 && dimensions.width >= 100,
                    'Skeleton reserves a visible painted loading area.',
                );
                await frame
                    .getByRole('button', { name: 'Animate placeholders', exact: true })
                    .click();
                await page.waitForFunction(() => {
                    const hosts = document.querySelectorAll(
                        '#skeleton + * wa-skeleton, section[aria-labelledby="skeleton"] wa-skeleton',
                    );
                    return [...hosts].some(
                        (element) =>
                            getComputedStyle(element.shadowRoot.querySelector('[part="indicator"]'))
                                .animationName === 'pulse',
                    );
                });
                assert.equal(await skeletons.nth(1).getAttribute('effect'), 'pulse');
                assert.equal(await skeletons.nth(2).getAttribute('effect'), 'sheen');
                const animations = await skeletons.evaluateAll((hosts) =>
                    hosts.map(
                        (element) =>
                            getComputedStyle(element.shadowRoot.querySelector('[part="indicator"]'))
                                .animationName,
                    ),
                );
                assert.deepEqual(animations, ['none', 'pulse', 'sheen']);
                await frame.screenshot({ path: resolve(artifacts, 'skeleton-effects.png') });
                await frame.getByRole('button', { name: 'Pause animations', exact: true }).click();
                assert.deepEqual(
                    await skeletons.evaluateAll((hosts) => hosts.map((element) => element.effect)),
                    ['none', 'none', 'none'],
                );
                skeletonWorkflows++;
            }
            if (item.implementation.export === 'Tooltip') {
                const tooltip = frame.locator('wa-tooltip');
                const content = tooltip.locator('[part="body"]');
                await frame
                    .locator('wa-button')
                    .first()
                    .evaluate((element) =>
                        element.scrollIntoView({ block: 'center', behavior: 'instant' }),
                    );
                await nativeTransition(tooltip, 'wa-after-show', () =>
                    frame.getByRole('button', { name: 'Show help', exact: true }).click(),
                );
                await content.waitFor({ state: 'visible' });
                await page.screenshot({ path: resolve(artifacts, 'tooltip-open.png') });
                await nativeTransition(tooltip, 'wa-after-hide', () =>
                    frame.getByRole('button', { name: 'Hide help', exact: true }).click(),
                );
                await content.waitFor({ state: 'hidden' });
                const target = frame.getByRole('button', { name: /Save help/ }).first();
                await nativeTransition(tooltip, 'wa-after-show', () => target.focus());
                await content.waitFor({ state: 'visible' });
                await nativeTransition(tooltip, 'wa-after-hide', () =>
                    page.keyboard.press('Escape'),
                );
                await content.waitFor({ state: 'hidden' });
                tooltipWorkflows++;
            }
            checked++;
        }
        const supplemental = page.locator('[data-demo-frame]:not([data-catalog-demo])');
        for (const frame of await supplemental.all()) {
            assert(
                (await frame.locator('details [data-code-language] pre code').count()) > 0,
                'Every supplemental scenario displays its source.',
            );
            await frame.getByRole('button', { name: 'Compact', exact: true }).click();
            const compact = await frame.locator('[data-demo-viewport]').boundingBox();
            assert(
                compact.width > 0 && compact.width <= 321,
                'Supplemental scenario supports compact view.',
            );
            await frame.getByRole('button', { name: 'Full', exact: true }).click();
            supplementalChecked++;
        }
    }
    const implemented = catalog.groups
        .flatMap((group) => group.components)
        .filter((item) => item.implementation.state === 'implemented');
    assert.equal(exportsChecked, implemented.length);
    assert.equal(
        checked,
        implemented.filter((item) => item.implementation.demoOwner === item.implementation.export)
            .length,
    );

    await navigate(
        new URL('/docs/front-awesome/web-awesome/components/media#handle-load-and-error', base)
            .href,
    );
    const eventsFrame = page
        .locator('[data-demo-frame]')
        .filter({ has: page.getByRole('heading', { name: 'Native icon events', exact: true }) });
    const iconStatus = eventsFrame.locator('[data-demo-viewport] output');
    await eventsFrame.getByRole('button', { name: 'Load local SVG', exact: true }).click();
    await iconStatus.filter({ hasText: 'Icon loaded.' }).waitFor({ state: 'visible' });
    assert.equal(
        await eventsFrame.locator('[data-demo-viewport] wa-icon svg').count(),
        1,
        'The local SVG is painted.',
    );
    await eventsFrame.getByRole('button', { name: 'Try a missing SVG', exact: true }).click();
    await iconStatus.filter({ hasText: 'Icon failed to load.' }).waitFor({ state: 'visible' });
    await eventsFrame.getByRole('button', { name: 'Load local SVG', exact: true }).click();
    await iconStatus.filter({ hasText: 'Icon loaded.' }).waitFor({ state: 'visible' });
    await eventsFrame.getByRole('button', { name: 'Reset icon events', exact: true }).click();
    assert.equal(await eventsFrame.locator('[data-demo-viewport] wa-icon').count(), 0);
    const transformsFrame = page
        .locator('[data-demo-frame]')
        .filter({ has: page.getByRole('heading', { name: 'Icon transformations', exact: true }) });
    assert.equal(await transformsFrame.locator('[data-demo-viewport] wa-icon').count(), 0);
    await transformsFrame
        .getByRole('button', { name: 'Show transformations', exact: true })
        .click();
    assert.equal(await transformsFrame.locator('[data-demo-viewport] wa-icon').count(), 7);
    await transformsFrame
        .getByRole('button', { name: 'Start icon animation', exact: true })
        .click();
    assert.equal(
        await transformsFrame
            .locator('[data-demo-viewport] wa-icon[name="spinner"]')
            .getAttribute('animation'),
        'spin',
    );
    await transformsFrame
        .getByRole('button', { name: 'Pause icon animation', exact: true })
        .click();
    assert.equal(
        await transformsFrame
            .locator('[data-demo-viewport] wa-icon[name="spinner"]')
            .getAttribute('animation'),
        null,
    );
    await transformsFrame
        .getByRole('button', { name: 'Reset transformations', exact: true })
        .click();
    assert.equal(await transformsFrame.locator('[data-demo-viewport] wa-icon').count(), 0);
    iconWorkflows += 2;

    await navigate(
        new URL('/docs/front-awesome/web-awesome/components/forms#file-input', base).href,
    );
    const fileFrame = page.locator('[data-catalog-demo="FileInput"]');
    await fileFrame.locator('wa-file-input input[type="file"]').setInputFiles({
        name: 'example.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('Example'),
    });
    await fileFrame
        .locator('[data-demo-viewport] output')
        .filter({ hasText: 'example.txt' })
        .waitFor({ state: 'visible' });
    await fileFrame.getByRole('button', { name: 'Clear selection', exact: true }).click();
    assert.equal(
        (await fileFrame.locator('[data-demo-viewport] output').textContent()).trim(),
        'No files selected',
    );
    formWorkflows++;

    const richTextFrame = page.locator('[data-catalog-demo="RichTextEditor"]');
    {
        const editor = richTextFrame.locator('wa-rich-text-editor');
        const content = editor.getByRole('textbox', { name: /^Release notes\b/ });
        const output = richTextFrame.locator('[data-demo-viewport] output');
        await content.filter({ hasText: 'Release notes' }).waitFor();
        assert.equal(await content.textContent(), 'Release notes');
        await content.press('ControlOrMeta+a');
        await editor.getByRole('button', { name: 'Bold', exact: true }).click();
        const formatted = '<p><strong>Release notes</strong></p>';
        await output.filter({ hasText: `Current HTML: ${formatted}` }).waitFor();
        await richTextFrame.getByRole('button', { name: 'Submit example', exact: true }).click();
        await output.filter({ hasText: `Submitted HTML: ${formatted}` }).waitFor();
        await richTextFrame.getByRole('button', { name: 'Reset editor', exact: true }).click();
        await output.filter({ hasText: 'Current HTML: <p>Release notes</p>' }).waitFor();
        assert.equal(await output.count(), 1);
        formWorkflows++;
    }

    const frameByTitle = (title) =>
        page
            .locator('[data-demo-frame]')
            .filter({ has: page.getByRole('heading', { name: title, exact: true }) });
    const liveOutput = (frame) => frame.locator('[data-demo-viewport] output');
    async function ratingClick(host, index) {
        await host.evaluate(async (element) => {
            element.scrollIntoView({ block: 'center', behavior: 'instant' });
            await element.updateComplete;
            await new Promise(requestAnimationFrame);
        });
        const symbol = await host.locator('.symbol').nth(index).boundingBox();
        assert(symbol && symbol.width > 0, 'A bound rating has a visible click target.');
        await page.mouse.click(symbol.x + symbol.width / 2, symbol.y + symbol.height / 2);
    }
    const inputFrame = page.locator('[data-catalog-demo="Input"]');
    const nameInput = inputFrame.locator('wa-input input');
    await nameInput.fill('Katherine');
    await liveOutput(inputFrame).filter({ hasText: 'Katherine' }).waitFor();
    await inputFrame.getByRole('button', { name: 'Use Grace', exact: true }).click();
    assert.equal(await nameInput.inputValue(), 'Grace');
    await inputFrame.locator('wa-input').getByRole('button', { name: /clear/i }).click();
    assert.equal(await nameInput.inputValue(), '');
    assert.equal((await liveOutput(inputFrame).textContent()).trim(), '');
    await inputFrame.getByRole('button', { name: 'Reset name', exact: true }).click();
    assert.equal(await nameInput.inputValue(), 'Ada');
    formWorkflows++;

    const inertiaFrame = frameByTitle('Bind text, boolean, and numeric Inertia fields');
    const mixedGrid = inertiaFrame.locator('[data-demo-viewport] .grid');
    const gridCells = () =>
        mixedGrid.locator(':scope > div').evaluateAll((cells) =>
            cells.map((cell) => {
                const rect = cell.getBoundingClientRect();
                return { x: rect.x, y: rect.y, width: rect.width };
            }),
        );
    await inertiaFrame.getByRole('button', { name: 'Compact', exact: true }).click();
    const compactCells = await gridCells();
    assert(
        compactCells.every((cell) => Math.abs(cell.x - compactCells[0].x) < 1),
        'Compact Inertia fields use one column.',
    );
    const compactContent = await inertiaFrame
        .locator('[data-demo-viewport] > div')
        .first()
        .evaluate((element) => ({ visible: element.clientWidth, content: element.scrollWidth }));
    assert(
        compactContent.content <= compactContent.visible + 1,
        'Compact Inertia fields do not clip horizontally.',
    );
    await inertiaFrame.screenshot({ path: resolve(artifacts, 'inertia-compact.png') });
    await inertiaFrame.getByRole('button', { name: 'Full', exact: true }).click();
    const fullGrid = await mixedGrid.boundingBox();
    const fullCells = await gridCells();
    const gridBreakpoint = await page.evaluate(
        () => 24 * Number.parseFloat(getComputedStyle(document.documentElement).fontSize),
    );
    if (fullGrid.width >= gridBreakpoint) {
        assert(
            Math.abs(fullCells[0].y - fullCells[1].y) < 1 && fullCells[1].x > fullCells[0].x + 1,
            'Wide Inertia preview uses two columns.',
        );
    } else {
        assert(
            fullCells.every((cell) => Math.abs(cell.x - fullCells[0].x) < 1),
            'A narrow full preview keeps one column.',
        );
    }
    responsiveFormLayouts++;
    const emailInput = inertiaFrame.locator('wa-input input');
    await emailInput.fill('reader@example.com');
    await liveOutput(inertiaFrame).filter({ hasText: 'Email: reader@example.com.' }).waitFor();
    await inertiaFrame.getByRole('button', { name: "Use Grace's email", exact: true }).click();
    assert.equal(await emailInput.inputValue(), 'grace@example.com');
    await inertiaFrame.locator('wa-checkbox [part~="control"]').click();
    await liveOutput(inertiaFrame).filter({ hasText: 'Subscribed: true.' }).waitFor();
    await ratingClick(inertiaFrame.locator('wa-rating'), 3);
    await liveOutput(inertiaFrame).filter({ hasText: 'Score: 4.' }).waitFor();
    await inertiaFrame.locator('wa-slider [role="slider"]').press('ArrowRight');
    await liveOutput(inertiaFrame).filter({ hasText: 'Volume: 30.' }).waitFor();
    await inertiaFrame.getByRole('button', { name: 'Simulate server errors', exact: true }).click();
    await inertiaFrame.getByText('Email is already taken.', { exact: true }).waitFor();
    await inertiaFrame.getByText('Choose at least three stars.', { exact: true }).waitFor();
    assert.equal(await inertiaFrame.locator('wa-input').getAttribute('aria-invalid'), 'true');
    await inertiaFrame.screenshot({ path: resolve(artifacts, 'inertia-errors.png') });
    await emailInput.fill('updated@example.com');
    await inertiaFrame.getByText('Email is already taken.', { exact: true }).waitFor();
    await inertiaFrame.getByRole('button', { name: 'Clear server errors', exact: true }).click();
    await inertiaFrame
        .getByText('Email is already taken.', { exact: true })
        .waitFor({ state: 'hidden' });
    assert.equal(await inertiaFrame.locator('wa-input').getAttribute('aria-invalid'), null);
    await inertiaFrame.getByRole('button', { name: 'Reset form values', exact: true }).click();
    assert.equal(await emailInput.inputValue(), 'ada@example.com');
    await liveOutput(inertiaFrame)
        .filter({ hasText: 'Subscribed: false. Score: 2. Volume: 25.' })
        .waitFor();
    formWorkflows++;

    const collectionFrame = frameByTitle('Bind selections, tags, and local files');
    await collectionFrame
        .getByRole('button', { name: 'Use Portugal and two topics', exact: true })
        .click();
    await liveOutput(collectionFrame)
        .filter({ hasText: 'Country: pt. Topics: vue, forms.' })
        .waitFor();
    assert.equal(
        await collectionFrame.locator('wa-select').evaluate((element) => element.value),
        'pt',
    );
    await collectionFrame.locator('wa-select').click();
    await collectionFrame.locator('wa-option[value="ca"]').click();
    await liveOutput(collectionFrame).filter({ hasText: 'Country: ca.' }).waitFor();
    const tagInput = collectionFrame.locator('wa-tag-input input');
    await tagInput.fill('laravel');
    await tagInput.press('Enter');
    await liveOutput(collectionFrame).filter({ hasText: 'Topics: vue, forms, laravel.' }).waitFor();
    await collectionFrame.locator('wa-file-input input[type="file"]').setInputFiles({
        name: 'attachment.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('Local attachment'),
    });
    await liveOutput(collectionFrame).filter({ hasText: 'Files: attachment.txt.' }).waitFor();
    await collectionFrame
        .getByRole('button', { name: 'Simulate collection errors', exact: true })
        .click();
    await collectionFrame.getByText('Choose at least one local file.', { exact: true }).waitFor();
    await collectionFrame
        .getByRole('button', { name: 'Clear collection errors', exact: true })
        .click();
    await collectionFrame
        .getByText('Choose at least one local file.', { exact: true })
        .waitFor({ state: 'hidden' });
    await collectionFrame
        .getByRole('button', { name: 'Reset collection values', exact: true })
        .click();
    await liveOutput(collectionFrame)
        .filter({ hasText: 'Country: br. Topics: docs. Files: none.' })
        .waitFor();
    formWorkflows++;

    const calendarFrame = frameByTitle('Share an Inertia date between input and calendar');
    await calendarFrame.getByRole('button', { name: 'Use February 20', exact: true }).click();
    await liveOutput(calendarFrame).filter({ hasText: 'Delivery date: 2026-02-20.' }).waitFor();
    assert.equal(
        await calendarFrame.locator('wa-date-input').evaluate((element) => element.value),
        '2026-02-20',
    );
    const calendar = calendarFrame.locator('wa-date-picker:visible');
    await calendar.locator('button[data-date="2026-02-21"]').click();
    await liveOutput(calendarFrame).filter({ hasText: 'Delivery date: 2026-02-21.' }).waitFor();
    assert.equal(
        await calendarFrame.locator('wa-date-input').evaluate((element) => element.value),
        '2026-02-21',
    );
    await calendar.locator('button[data-date="2026-02-21"]').press('ArrowRight');
    assert.equal(
        await calendar.evaluate((element) => element.value),
        '2026-02-21',
        'Moving calendar focus does not select another date.',
    );
    await liveOutput(calendarFrame).filter({ hasText: 'Delivery date: 2026-02-21.' }).waitFor();
    await calendarFrame.getByRole('button', { name: 'Simulate date error', exact: true }).click();
    await calendarFrame
        .getByText('Choose an available delivery date.', { exact: true })
        .first()
        .waitFor();
    await calendarFrame.getByRole('button', { name: 'Clear date error', exact: true }).click();
    await calendarFrame
        .getByText('Choose an available delivery date.', { exact: true })
        .first()
        .waitFor({ state: 'hidden' });
    await calendarFrame.getByRole('button', { name: 'Reset date', exact: true }).click();
    await liveOutput(calendarFrame).filter({ hasText: 'Delivery date: 2026-01-15.' }).waitFor();
    formWorkflows++;

    const manualFrame = frameByTitle('Validate local values without submitting');
    await manualFrame.getByRole('button', { name: 'Validate local values', exact: true }).click();
    await manualFrame.getByText('Enter a display name.', { exact: true }).waitFor();
    await manualFrame.locator('wa-input input').fill('Lin');
    await manualFrame
        .getByText('Enter a display name.', { exact: true })
        .waitFor({ state: 'hidden' });
    await manualFrame.locator('wa-checkbox [part~="control"]').click();
    await ratingClick(manualFrame.locator('wa-rating'), 3);
    await liveOutput(manualFrame)
        .filter({ hasText: 'Name: Lin. Enabled: true. Rating: 4.' })
        .waitFor();
    await manualFrame
        .getByText('Choose at least three stars.', { exact: true })
        .waitFor({ state: 'hidden' });
    await manualFrame.getByRole('button', { name: 'Reset local validation', exact: true }).click();
    await liveOutput(manualFrame)
        .filter({ hasText: 'Name: empty. Enabled: false. Rating: 0.' })
        .waitFor();
    formWorkflows++;

    const bridgeFrame = frameByTitle('Reuse the public bridge in a custom text field');
    await bridgeFrame
        .getByRole('textbox', { name: 'Custom model field', exact: true })
        .fill('Katherine');
    await bridgeFrame
        .getByRole('textbox', { name: 'Custom Inertia field', exact: true })
        .fill('Dorothy');
    await liveOutput(bridgeFrame).filter({ hasText: 'Model: Katherine. Form: Dorothy.' }).waitFor();
    await bridgeFrame
        .getByRole('button', { name: 'Update both custom fields', exact: true })
        .click();
    assert.equal(
        await bridgeFrame
            .getByRole('textbox', { name: 'Custom model field', exact: true })
            .inputValue(),
        'Lin',
    );
    assert.equal(
        await bridgeFrame
            .getByRole('textbox', { name: 'Custom Inertia field', exact: true })
            .inputValue(),
        'Margaret',
    );
    await bridgeFrame
        .getByRole('button', { name: 'Simulate custom field error', exact: true })
        .click();
    await bridgeFrame.getByText('This nickname is already taken.', { exact: true }).waitFor();
    assert.equal(
        await bridgeFrame
            .getByRole('textbox', { name: 'Custom Inertia field', exact: true })
            .getAttribute('aria-invalid'),
        'true',
    );
    await bridgeFrame
        .getByRole('button', { name: 'Clear custom field error', exact: true })
        .click();
    await bridgeFrame
        .getByText('This nickname is already taken.', { exact: true })
        .waitFor({ state: 'hidden' });
    formWorkflows++;

    await navigate(new URL('/docs/front-awesome/web-awesome/components/forms#rating', base).href);
    const ratingFrame = page.locator('[data-catalog-demo="Rating"]');
    const rating = ratingFrame.locator('wa-rating');
    await rating.locator('.symbol').first().waitFor({ state: 'visible' });
    async function clickStar(index) {
        await rating.evaluate((element) =>
            element.scrollIntoView({ block: 'center', behavior: 'instant' }),
        );
        const symbol = await rating.locator('.symbol').nth(index).boundingBox();
        assert(symbol && symbol.width > 0, 'The target star is visible.');
        await page.mouse.click(symbol.x + symbol.width / 2, symbol.y + symbol.height / 2);
        const expected = String(index + 1);
        await page.waitForFunction(
            ({ expected }) => {
                const element = document.querySelector('[data-catalog-demo="Rating"] wa-rating');
                const frame = element.closest('[data-demo-frame]');
                return (
                    element.getAttribute('aria-valuenow') === expected &&
                    frame.querySelector('output[aria-live]')?.textContent.trim() ===
                        `Current value: ${expected}`
                );
            },
            { expected },
        );
        ratingPointerSelections++;
    }

    for (const size of ['Compact', 'Wide', 'Full']) {
        await ratingFrame.getByRole('button', { name: size, exact: true }).click();
        for (let index = 0; index < 5; index++) {
            await clickStar(index);
        }
        const dimensions = await rating.evaluate((element) => ({
            host: element.getBoundingClientRect().width,
            symbols: element.shadowRoot.querySelector('.symbols').getBoundingClientRect().width,
        }));
        assert(
            Math.abs(dimensions.host - dimensions.symbols) < 1,
            `Rating hit target matches visible symbols at ${size}`,
        );
    }
    await ratingFrame.getByRole('button', { name: 'Compact', exact: true }).click();
    const handle = ratingFrame.getByRole('separator');
    await handle.press('ArrowRight');
    assert.equal(await handle.getAttribute('aria-valuenow'), '330');
    await handle.press('Home');
    assert.equal(await handle.getAttribute('aria-valuenow'), '280');
    await handle.press('End');
    const initial = Number(await handle.getAttribute('aria-valuenow'));
    const grip = await handle.boundingBox();
    await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2);
    await page.mouse.down();
    await page.mouse.move(grip.x + grip.width / 2 - 60, grip.y + grip.height / 2, { steps: 8 });
    await page.mouse.up();
    assert(
        Number(await handle.getAttribute('aria-valuenow')) < initial - 90,
        'Pointer drag resizes the centered viewport',
    );
    await ratingFrame.getByRole('button', { name: 'Compact', exact: true }).click();
    await clickStar(2);
    await ratingFrame.screenshot({ path: resolve(artifacts, 'rating-compact.png') });
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.waitForFunction(() => document.documentElement.classList.contains('dark'));
    await ratingFrame.screenshot({ path: resolve(artifacts, 'rating-dark.png') });
    await page.emulateMedia({ colorScheme: 'light' });
    await page.waitForFunction(() => !document.documentElement.classList.contains('dark'));
    await page.setViewportSize({ width: 390, height: 844 });
    await clickStar(0);
    await clickStar(2);
    await page.waitForFunction(
        () =>
            document
                .querySelector('[data-catalog-demo="Rating"] wa-rating')
                .closest('[data-demo-frame]')
                .querySelector('output[aria-live]')
                ?.textContent.trim() === 'Current value: 3',
    );
    const mobile = await page.evaluate(() => ({
        width: innerWidth,
        content: document.documentElement.scrollWidth,
    }));
    assert(
        mobile.content <= mobile.width + 1,
        `Forms has no document overflow at 390px (${mobile.content}px content)`,
    );
    await ratingFrame.screenshot({ path: resolve(artifacts, 'rating-mobile.png') });
    const historicalInputAnchors = [
        'use-v-model',
        'bind-an-inertia-form',
        'display-server-errors',
        'keep-web-awesome-behavior',
        'binding-contract',
        'reuse-the-bridge',
    ];
    for (const prefix of ['/docs', '/packages']) {
        for (const anchor of historicalInputAnchors) {
            await navigate(new URL(`${prefix}/front-awesome/input#${anchor}`, base).href);
            assert.equal(
                new URL(page.url()).pathname,
                '/docs/front-awesome/web-awesome/components/forms',
            );
            assert.equal(new URL(page.url()).hash, `#${anchor}`);
            await page.locator(`[id="${anchor}"]`).waitFor({ state: 'visible' });
        }
    }
    const bindingSubsections = ['bind-collections', 'bind-dates', 'manual-validation'];
    for (const anchor of bindingSubsections) {
        await navigate(
            new URL(`/docs/front-awesome/web-awesome/components/forms#${anchor}`, base).href,
        );
        await page.locator(`h4[id="${anchor}"]`).waitFor({ state: 'visible' });
        await page.waitForFunction((id) => {
            const heading = document.getElementById(id);
            const header = document.querySelector('header');
            if (!heading || !header) return false;
            const top = heading.getBoundingClientRect().top;
            const bottom = header.getBoundingClientRect().bottom;
            return top >= bottom && top <= bottom + 64;
        }, anchor);
    }

    await navigate(
        new URL('/docs/front-awesome/web-awesome/components/forms/masked-input', base).href,
    );
    const postalCode = page.locator('wa-input[name="postal_code"] input');
    await page.getByRole('button', { name: 'Load saved postal code', exact: true }).click();
    assert.equal(await postalCode.inputValue(), '01.310-100');
    await page.getByRole('button', { name: 'Preview submitted postal code', exact: true }).click();
    await page.getByRole('status').filter({ hasText: 'Submitted postal code 01310100' }).waitFor();

    const cpfHost = page.locator('wa-input[name="cpf"]');
    const cpf = cpfHost.locator('input');
    const previewValues = page.getByRole('button', { name: 'Preview form values', exact: true });
    const submittedValues = page.getByRole('status').filter({ hasText: 'Submitted CPF' });
    await page.locator('wa-input[name="address"] input').fill('2001:db8::1');
    await cpf.fill('012');
    await previewValues.click();
    assert.equal(
        await cpfHost.evaluate((element) => element.validationMessage),
        'Enter all eleven CPF digits.',
    );
    assert.equal(await submittedValues.count(), 0);
    await cpf.fill('01234567890');
    assert.equal(await cpf.inputValue(), '012.345.678-90');
    await previewValues.click();
    await submittedValues.filter({ hasText: '01234567890 and IP address 2001:db8::1' }).waitFor();

    await page
        .getByRole('main')
        .getByRole('link', { name: 'Format and check text with Masker', exact: true })
        .click();
    await page.waitForURL('**/docs/front-awesome/masker');
    const maskErrors = page.getByRole('table', { name: 'Mask errors' });
    assert.deepEqual(await maskErrors.getByRole('columnheader').allTextContents(), [
        'Code',
        'When it occurs',
        'Laravel message key',
    ]);
    const maskerFrame = page.locator('[data-demo-frame]').filter({
        has: page.getByRole('heading', { name: 'Format and edit a Brazilian postal code' }),
    });
    await maskerFrame.waitFor();
    const preview = maskerFrame.locator('[data-demo-viewport]');
    const saved = preview.locator('wa-input[name="saved_postal_code"] input');
    const edited = preview.locator('wa-input[name="edited_postal_code"] input');
    const format = preview.getByRole('button', { name: 'Format saved postal code' });
    const status = preview.getByRole('status');
    const alert = preview.getByRole('alert');

    await format.click();
    await status.filter({ hasText: 'Formatted value 01.310-100. Raw value 01310100.' }).waitFor();
    await edited.fill('01310100');
    assert.equal(await edited.inputValue(), '01.310-100');
    await preview.getByText('Model value 01310100.', { exact: true }).waitFor();

    await page.evaluate(() => {
        document.documentElement.lang = 'en';
    });
    await saved.fill('01310x00');
    await format.click();
    await alert.filter({ hasText: 'The value does not fit the mask.' }).waitFor();
    await status.waitFor({ state: 'detached' });

    await page.evaluate(() => {
        document.documentElement.lang = 'pt-BR';
    });
    await format.click();
    await alert.filter({ hasText: 'O valor não corresponde à máscara.' }).waitFor();
    await saved.fill('01310100');
    await format.click();
    await alert.waitFor({ state: 'detached' });
    await status.filter({ hasText: 'Formatted value 01.310-100. Raw value 01310100.' }).waitFor();

    assert.equal(errors.length, 0, errors.join('\n'));
    console.log(
        JSON.stringify(
            {
                catalogFrames: checked,
                implementedExports: exportsChecked,
                supplementalFrames: supplementalChecked,
                iconWorkflows,
                formWorkflows,
                namedStateWorkflows,
                responsiveFormLayouts,
                ratingPointerSelections,
                popoverWorkflows,
                tooltipWorkflows,
                skeletonWorkflows,
                pageWorkflows,
                maskerDemo: 'shared template, strict mismatch, locale change, recovery',
                resizing: 'presets, keyboard, pointer, mobile',
                themes: 'light and dark',
                historicalInputFragments: historicalInputAnchors.length * 2,
                visibleBindingSubsections: bindingSubsections.length,
                screenshots: artifacts,
                errors,
            },
            null,
            2,
        ),
    );
} catch (error) {
    console.error(
        JSON.stringify({
            url: page.url(),
            pageErrors: errors,
            visibleOutputs: await page
                .locator('[data-demo-viewport] output:visible')
                .allTextContents(),
        }),
    );
    throw error;
} finally {
    await context.close();
    await browser.close();
}

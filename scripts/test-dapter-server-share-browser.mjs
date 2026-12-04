import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = new URL(process.env.DOCS_BASE_URL ?? 'https://atb.test');
assert(base.hostname.endsWith('.test') || ['localhost', '127.0.0.1'].includes(base.hostname));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE });
const guide = new URL('/docs/dapter/vue-navigation', base).href;
const key = 'dapter_server_share_catalog.shared';
const start = (demo) =>
    demo.getByRole('button', { name: 'Start share catalog', exact: true }).click();
const row = (demo) => demo.locator('[data-share-rows]').getByText('Pencil case', { exact: true });

async function open(url) {
    const page = await browser.newPage();
    await page.context().routeWebSocket('**', () => {});
    await page.route('**/_boost/browser-logs', (route) => route.fulfill({ status: 204 }));
    await page.goto(url);
    return { page, demo: page.locator('[data-server-share-demo]') };
}

try {
    const { page, demo } = await open(guide);
    const source = demo.locator('details').filter({ hasText: 'View source' });
    await source.locator('summary').click();
    for (const file of [
        'ServerShareDemo.vue',
        'ShareCatalog.vue',
        'ServerShareController.php',
        'ServerShareCatalog.php',
        'FieldRecords.php',
    ]) {
        await source.getByText(file, { exact: true }).waitFor();
    }
    await source.locator('summary').click();
    await start(demo);
    await demo.locator('[data-share-rows]').getByText('Notebook 10', { exact: true }).waitFor();
    const sent = page.waitForResponse((response) =>
        new URL(response.url()).pathname.endsWith('/dapter/share/Dapter.ServerShareCatalog'),
    );
    await demo.getByRole('button', { name: 'Compare PHP and Vue links', exact: true }).click();
    const response = await sent;
    assert.equal(response.status(), 200);
    assert.equal(response.request().method(), 'POST');
    assert((await response.request().allHeaders())['x-xsrf-token']);
    await demo.getByText('The four URLs match.', { exact: true }).waitFor();
    await row(demo).waitFor();
    assert.equal(await demo.locator('[data-share-page]').innerText(), 'Page 2');
    const named = await demo.locator('[data-share-from="named"]').getAttribute('href');
    const vue = await demo.locator('[data-share-from="vue"]').getAttribute('href');
    const literal = await demo.locator('[data-share-from="literal"]').getAttribute('href');
    const remote = await demo.locator('[data-share-from="remote"]').getAttribute('href');
    assert.equal(vue, named);
    assert.equal(literal, named);
    assert.equal(remote, named);
    assert.equal((await response.json()).url, named);
    assert.match(new URL(named).searchParams.get(key), /^s1\./);

    const redirect = await demo
        .getByRole('link', { name: 'Open the Laravel redirect' })
        .getAttribute('href');
    for (const url of [named, vue, literal, remote, new URL(redirect, base).href]) {
        const fresh = await open(url);
        assert.equal(fresh.page.url(), named);
        assert.equal(
            await fresh.page.evaluate(() =>
                Object.keys(localStorage).some((key) => key.startsWith('dapter:state:')),
            ),
            false,
        );
        await start(fresh.demo);
        await row(fresh.demo).waitFor();
        await fresh.page.waitForURL((current) =>
            /^[a-f0-9-]{36}$/.test(current.searchParams.get(key)),
        );
        assert.equal(await fresh.demo.locator('[data-share-page]').innerText(), 'Page 2');
        await fresh.page.context().close();
    }
    await demo.getByRole('button', { name: 'Open through useDapter', exact: true }).click();
    await page.waitForURL(named);
    await start(demo);
    await row(demo).waitFor();
    console.log(
        'Verified identical PHP and Vue share URLs, redirects, and restoration in fresh browsers.',
    );
} finally {
    await browser.close();
}

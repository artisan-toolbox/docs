import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vite-plus/test';
import contracts from './fixtures/maintainer-deployment.json';
import Index from '../../pages/docs/maintainer/deployment/Index.vue';
import Deploy from '../../pages/docs/maintainer/deployment/Deploy.vue';
import Unlock from '../../pages/docs/maintainer/deployment/Unlock.vue';
import RepositoryTags from '../../pages/docs/maintainer/deployment/RepositoryTags.vue';
import Pm2 from '../../pages/docs/maintainer/deployment/Pm2.vue';
import Commands from '../../pages/docs/maintainer/Commands.vue';
import Development from '../../pages/docs/maintainer/Development.vue';

const releasedParagraphs = new Map([
    [
        'Run the same parallel configuration as CI:',
        'Run the checks configured for the source checkout:',
    ],
    [
        'The grouped Deployer tests, standard-input preservation and Windows input inheritance, isolated APT test environment, and Symfony 8.1.11 security updates described here are previews available on the current 1.x branch after the 1.10.0 release. They are not included in that stable release.',
        'Maintainer 1.11.0 includes the grouped Deployer tests, standard-input preservation and Windows input inheritance, isolated APT test environment, and Symfony 8.1.11 security updates described here.',
    ],
]);

const guides = [
    ['deployment/index', Index],
    ['deployment/deploy', Deploy],
    ['deployment/unlock', Unlock],
    ['deployment/repository-tags', RepositoryTags],
    ['deployment/pm2', Pm2],
    ['commands', Commands],
    ['development', Development],
].map(([source, component]) => ({
    source,
    component,
    document: contracts[source],
}));
const destinations = [
    ...new Set(
        guides.flatMap(({ document }) => document.links.map(({ slug }) => slug).filter(Boolean)),
    ),
];
const normalize = (text) => text.replace(/\s+/g, ' ').trim();
function navigation(prefix = '/docs') {
    return destinations.map((slug) => ({
        slug,
        href: `${prefix}/${slug}`,
        children: [],
    }));
}
function render(guide) {
    return mount(guide.component, {
        props: {
            navigation: navigation(),
            page: {
                title: guide.document.metadata.title,
                description: guide.document.metadata.description,
                package: {
                    title: 'Maintainer',
                    composerName: 'artisan-toolbox/maintainer',
                    documentedVersion: '1.10',
                    installedVersion: '1.10',
                    stability: 'Stable',
                },
            },
        },
    });
}

describe('Maintainer deployment and contributor guides', () => {
    for (const guide of guides) {
        it(`preserves every legacy paragraph, heading, anchor, and copyable example in ${guide.source}`, () => {
            const wrapper = render(guide);
            const { document } = guide;
            expect(wrapper.get('h1').text()).toBe(document.metadata.title);
            expect(wrapper.find('dl').exists()).toBe(false);
            expect(wrapper.get('[aria-label="Package details"]').text()).toContain('Maintainer');
            expect(wrapper.get('[aria-label="Package details"]').text()).toContain(
                'Documented version 1.10',
            );
            expect(wrapper.get('[aria-label="Package details"]').text()).toContain('Stable');
            const headings = document.headings.flatMap((heading) =>
                guide.source === 'development' && heading.id === 'local-development'
                    ? [
                          heading,
                          { level: 2, id: 'test-the-ci-helpers', text: 'Test the CI helpers' },
                      ]
                    : [heading],
            );
            expect(
                wrapper.findAll('h2, h3').map((heading) => ({
                    level: Number(heading.element.tagName.slice(1)),
                    id: heading.attributes('id'),
                    text: heading.text(),
                })),
            ).toEqual(headings);
            for (const anchor of document.anchors)
                expect(wrapper.get(`[id="${anchor}"]`).exists()).toBe(true);
            expect(wrapper.findAll('pre code').map((code) => code.text())).toEqual(
                document.examples.map(({ code }) =>
                    guide.source === 'development' &&
                    code === 'composer exec pest -- --parallel --processes=4'
                        ? 'php maintainer quality:check --no-interaction --strict'
                        : code,
                ),
            );
            expect(
                wrapper
                    .findAll('pre code')
                    .map((code) => code.classes().find((name) => name.startsWith('language-'))),
            ).toEqual(document.examples.map(({ language }) => `language-${language}`));
            expect(
                wrapper
                    .findAll('wa-button[aria-label^="Copy "]')
                    .every((button) => button.attributes('aria-label').startsWith('Copy ')),
            ).toBe(true);
            expect(wrapper.findAll('wa-button[aria-label^="Copy "]')).toHaveLength(
                document.examples.length,
            );
            const text = normalize(wrapper.text());
            for (const paragraph of document.paragraphs)
                expect(text).toContain(normalize(releasedParagraphs.get(paragraph) ?? paragraph));
            if (guide.source === 'development') {
                expect(text).toContain('php maintainer app:build before running the test suite.');
                expect(text).toContain('Windows runs Pest serially.');
                expect(text).toContain('The repository requires tests.yml before publication.');
                expect(text).toContain(
                    'runs the suite on PHP 8.5 and 8.6 on both Ubuntu and Windows',
                );
                expect(text).toContain('Each job tests the same builds/maintainer PHAR');
                expect(text).toContain("set MAINTAINER_TEST_PHAR to the candidate's absolute path");
                expect(text).toContain(
                    'The archive inspection and executable tests use that file.',
                );
                const verification = wrapper.get('section[aria-labelledby="test-the-ci-helpers"]');
                expect(verification.text()).toContain('uses: ./');
                expect(verification.text()).toContain('Reusable CI');
                expect(verification.text()).toContain('runs Pint');
            }
        });
        if (guide.document.links.length > 0) {
            it(`resolves every source link from navigation and reacts to updated routes in ${guide.source}`, async () => {
                const wrapper = render(guide);
                const expected = guide.document.links.map(({ href }) => href);
                expect(wrapper.findAll('a').map((link) => link.attributes('href'))).toEqual(
                    expected,
                );
                await wrapper.setProps({
                    navigation: navigation('/reference'),
                });
                expect(wrapper.findAll('a').map((link) => link.attributes('href'))).toEqual(
                    expected.map((href) => href.replace(/^\/docs\//, '/reference/')),
                );
                expect(
                    wrapper
                        .findAll('a')
                        .some((link) => link.attributes('href').startsWith('/packages/')),
                ).toBe(false);
            });
        }
    }
    it('identifies the released deployment workflow and searchable task selector', () => {
        for (const guide of guides.filter(
            ({ source }) => source !== 'deployment/repository-tags',
        )) {
            const text = normalize(render(guide).text());
            expect(text).toContain('Maintainer 1.11.0 includes');
            if (['deployment/index', 'deployment/deploy'].includes(guide.source)) {
                expect(text).toContain('Starting in Maintainer 1.12.0');
                expect(text).toContain('filter tasks by name');
            } else {
                expect(text).not.toContain('previews available');
            }
        }
    });
    it('retains the PM2 process replacement order and isolation constraints', () => {
        const wrapper = render(guides.find(({ source }) => source === 'deployment/pm2'));
        expect(wrapper.findAll('ol li').map((item) => normalize(item.text()))).toEqual([
            'It identifies application processes and any enabled legacy processes by their validated PM2 IDs.',
            'It deletes each selected ID and immediately runs pm2 save --force.',
            'It starts the ecosystem with --namespace and --update-env from release_path.',
            'It runs pm2 save --force again.',
        ]);
        expect(normalize(wrapper.text())).toContain('The task never runs pm2 delete all.');
        expect(normalize(wrapper.text())).toContain(
            'PM2 modules marked with pm2_env.pmx_module = true are always preserved.',
        );
    });
    it('keeps repository tag examples scoped to arbitrary consuming projects', () => {
        const wrapper = render(
            guides.find(({ source }) => source === 'deployment/repository-tags'),
        );
        expect(wrapper.get('pre code').text()).toContain("set('branch', '2.x');");
        expect(wrapper.findAll('pre code').at(-1).text()).toBe(
            'vendor/bin/maintainer deploy production --tag=v2.1.0',
        );
    });
});

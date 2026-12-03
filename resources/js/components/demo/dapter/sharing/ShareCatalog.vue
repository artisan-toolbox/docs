<script setup>
import { ref } from 'vue';
import { useDapter, useDataAdapter } from '@artisan-toolbox/dapter';
import { Button } from '@artisan-toolbox/front-awesome/components/WebAwesome';

const props = defineProps({ endpoints: { type: Object, required: true } });
const catalog = useDataAdapter('Dapter.ServerShareCatalog', { protocol: 2, id: 'shared' });
const links = ref(null);
const busy = ref(false);
const failure = ref('');

async function loadUrl(endpoint) {
    const response = await fetch(endpoint, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Laravel could not create the share URL.');
    return (await response.json()).url;
}

function remoteBuilder() {
    return useDapter('Dapter.ServerShareCatalog')
        .share('docs.show', { slug: 'dapter/vue-navigation' })
        .adapterId('shared')
        .searchField('name', 'Pencil', 'starts_with')
        .orderBy('name', 'asc', 'natural')
        .perPage(1)
        .page(2);
}

async function redirectFromVue() {
    busy.value = true;
    failure.value = '';
    try {
        await remoteBuilder().toRedirect();
    } catch (error) {
        failure.value = error.message;
    } finally {
        busy.value = false;
    }
}

async function compare() {
    busy.value = true;
    failure.value = '';
    links.value = null;
    try {
        const result = await catalog.replaceState({
            version: 2,
            fields: { name: { search: { value: 'Pencil', matchType: 'starts_with' } } },
            global: {},
            searchMatch: 'all',
            order: {
                kind: 'fields',
                terms: [{ field: 'name', direction: 'asc', sortType: 'natural' }],
            },
            paging: { mode: 'offset', current: 2, per_page: 1 },
        });
        const vue = catalog.share();
        if (result.status !== 'success' || !vue)
            throw new Error('The share catalog could not read page 2.');
        const [named, literal, remote] = await Promise.all([
            loadUrl(props.endpoints.named),
            loadUrl(props.endpoints.literal),
            remoteBuilder().toString(),
        ]);
        links.value = { vue, named, literal, remote };
    } catch (error) {
        failure.value = error.message;
    } finally {
        busy.value = false;
    }
}
</script>

<template>
    <div class="flex min-w-0 flex-col items-start gap-3">
        <p v-if="catalog.error" role="alert">{{ catalog.error.message }}</p>
        <p v-else-if="!catalog.ready" role="status">Loading the share catalog.</p>
        <template v-else>
            <p data-share-page>Page {{ catalog.paging.current }}</p>
            <ul data-share-rows>
                <li v-for="item in catalog.data" :key="item.id">{{ item.name }}</li>
            </ul>
        </template>
        <Button :disabled="busy || !catalog.ready" @click="compare"
            >Compare PHP and Vue links</Button
        >
        <a class="underline" :href="endpoints.redirect">Open the Laravel redirect</a>
        <Button :disabled="busy" @click="redirectFromVue">Open through useDapter</Button>
        <p v-if="failure" role="alert">{{ failure }}</p>
        <template v-if="links">
            <p role="status">
                {{
                    links.named === links.vue &&
                    links.literal === links.vue &&
                    links.remote === links.vue
                        ? 'The four URLs match.'
                        : 'Open this guide without extra URL parameters or a fragment to compare identical destinations.'
                }}
            </p>
            <ul class="flex min-w-0 flex-col gap-2">
                <li>
                    <a class="underline" :href="links.named" data-share-from="named"
                        >Open the named-route link</a
                    >
                </li>
                <li>
                    <a class="underline" :href="links.literal" data-share-from="literal"
                        >Open the literal-URL link</a
                    >
                </li>
                <li>
                    <a class="underline" :href="links.vue" data-share-from="vue"
                        >Open the accepted listing link</a
                    >
                </li>
                <li>
                    <a class="underline" :href="links.remote" data-share-from="remote"
                        >Open the useDapter link</a
                    >
                </li>
            </ul>
        </template>
    </div>
</template>

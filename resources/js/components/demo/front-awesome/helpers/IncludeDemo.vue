<script setup>
import { ref } from 'vue';
import { Include, Button } from '@artisan-toolbox/front-awesome/components/WebAwesome';

const selection = ref(null);
const status = ref('Ready');

function load(selectionMode) {
    selection.value = selectionMode;
    status.value = 'Loading local content...';
}

function reset() {
    selection.value = null;
    status.value = 'Ready';
}
</script>

<template>
    <div class="flex min-w-0 flex-col gap-4" data-docs-outline-exclude>
        <div class="flex flex-wrap gap-2">
            <Button type="button" :disabled="selection === 'section'" @click="load('section')">
                Load selected section
            </Button>
            <Button type="button" :disabled="selection === 'whole'" @click="load('whole')">
                Load whole file
            </Button>
            <Button v-if="selection" type="button" @click="reset">Reset include</Button>
        </div>
        <div class="min-w-0">
            <Include
                v-if="selection"
                :key="selection"
                src="/examples/front-awesome/include.html#install"
                :without-fragment="selection === 'whole'"
                @wa-load="status = 'Local content loaded'"
                @wa-error="status = 'Content unavailable. Reset and try again.'" />
        </div>
        <div class="min-w-0">
            <output aria-live="polite">{{ status }}</output>
        </div>
    </div>
</template>

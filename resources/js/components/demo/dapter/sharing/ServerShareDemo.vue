<script setup>
import { ref } from 'vue';
import { Button } from '@artisan-toolbox/front-awesome/components/WebAwesome';
import ShareCatalog from './ShareCatalog.vue';

defineProps({ endpoints: { type: Object, required: true } });
const started = ref(false);
</script>

<template>
    <ShareCatalog v-if="started" :endpoints="endpoints" />
    <Button v-else @click="started = true">Start share catalog</Button>
</template>

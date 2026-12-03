<script setup>
import { ref } from 'vue';
import { Button, NumberTicker } from '@artisan-toolbox/front-awesome/components/WebAwesome';

const run = ref(0);
</script>

<template>
    <div class="space-y-3">
        <Button type="button" @click="run++">Count to €1,250</Button>
        <div v-if="run" class="wa-heading-l">
            <NumberTicker
                :key="run"
                :start-value="1000"
                :value="1250"
                :duration="1200"
                type="currency"
                currency="EUR"
                lang="en-US"
                eager />
        </div>
    </div>
</template>

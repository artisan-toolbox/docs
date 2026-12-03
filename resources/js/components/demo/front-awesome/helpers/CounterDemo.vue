<script setup>
import { ref } from 'vue';
import { Button, Counter } from '@artisan-toolbox/front-awesome/components/WebAwesome';

const duration = 5000;
const run = ref(0);
const finished = ref(false);

function start() {
    finished.value = false;
    run.value++;
}
</script>

<template>
    <div class="space-y-3">
        <Button type="button" @click="start">Start countdown</Button>
        <div v-if="run">
            <Counter
                :key="run"
                :duration="duration"
                label="Time remaining"
                largest-unit="seconds"
                @wa-finish="finished = true" />
        </div>
        <output v-if="finished" aria-live="polite">Time is up.</output>
    </div>
</template>

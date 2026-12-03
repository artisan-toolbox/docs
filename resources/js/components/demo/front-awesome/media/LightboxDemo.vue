<script setup>
import { ref } from 'vue';
import { Lightbox, LightboxItem } from '@artisan-toolbox/front-awesome/components/WebAwesome';

const open = ref(false);
const index = ref(0);
const images = [
    {
        src: '/images/brand/artisan-toolbox-icon.png',
        alt: 'Artisan Toolbox icon',
        caption: 'Artisan Toolbox icon',
    },
    {
        src: '/images/brand/social-card.png',
        alt: 'Artisan Toolbox social card',
        caption: 'Artisan Toolbox social card',
    },
];
</script>

<template>
    <Lightbox
        v-model:open="open"
        v-model:index="index"
        class="wa-cluster"
        label="Artisan Toolbox artwork"
        with-thumbnails
        loop>
        <LightboxItem v-for="image in images" :key="image.src" v-bind="image">
            <img :src="image.src" :alt="image.alt" class="size-28 object-contain" />
        </LightboxItem>
    </Lightbox>
</template>

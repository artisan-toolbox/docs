<script setup>
import DocsLink from '@/components/docs/DocsLink.vue';
import InstallCommand from '@/components/docs/InstallCommand.vue';

defineProps({
    metadata: { type: Object, required: true },
});
</script>

<template>
    <div id="passive-preview" class="flex flex-col gap-3">
        <InstallCommand :package="metadata" label="Install Filoquent with Composer" />
        <p>
            <DocsLink href="https://github.com/artisan-toolbox/filoquent/releases"
                >Published Filoquent releases</DocsLink
            >
        </p>
    </div>
</template>

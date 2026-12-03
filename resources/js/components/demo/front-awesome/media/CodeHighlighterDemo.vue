<script setup>
import { CodeHighlighter } from '@artisan-toolbox/front-awesome/components/WebAwesome';

const code = '<wa-button variant="brand">Launch</wa-button>';
</script>

<template>
    <CodeHighlighter language="html" label="Launch button source" :code="code" />
</template>

<script setup>
import { MaskError, useMasker } from '@artisan-toolbox/front-awesome';
import Button from '@artisan-toolbox/front-awesome/components/Button.vue';
import Input from '@artisan-toolbox/front-awesome/components/Input.vue';
import MaskedInput from '@artisan-toolbox/front-awesome/components/MaskedInput.vue';
import { ref } from 'vue';

const masker = useMasker();
const template = masker.templates.brazilian.cep();
const saved = ref('01310100');
const edited = ref('');
const result = ref(null);
const message = ref('');

function formatSavedPostalCode() {
    try {
        result.value = masker.apply(saved.value, template, { strict: true });
        message.value = '';
    } catch (error) {
        if (!(error instanceof MaskError)) throw error;

        result.value = null;
        message.value = error.message;
    }
}
</script>

<template>
    <div class="grid min-w-0 gap-5">
        <form class="grid gap-3" @submit.prevent="formatSavedPostalCode">
            <div>
                <Input
                    v-model="saved"
                    label="Saved postal code"
                    name="saved_postal_code"
                    hint="Try 01310100 or replace a digit with a letter." />
            </div>
            <div>
                <Button type="submit">Format saved postal code</Button>
            </div>
            <p v-if="result" role="status">
                Formatted value <code>{{ result.formatted }}</code>. Raw value
                <code>{{ result.raw }}</code>.
            </p>
            <p v-if="message" role="alert">{{ message }}</p>
        </form>
        <div>
            <MaskedInput
                v-model="edited"
                :mask="template"
                label="Edit a postal code"
                name="edited_postal_code"
                hint="Enter the same eight digits." />
            <p v-if="edited" class="mt-1 text-sm">Model value <code>{{ edited }}</code>.</p>
        </div>
    </div>
</template>

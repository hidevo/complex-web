<template>
    <q-select v-model="attribute.data" multiple :label="attribute.label"
        :max-values="(attribute as SelectorAttribute).multiple ? null : 1"
        :options="(attribute as SelectorAttribute).options">
        <template v-slot:option="{ itemProps, opt, selected, toggleOption }">
            <q-item v-bind="itemProps" dense>
                <q-item-section side>
                    <q-checkbox :model-value="selected" @update:model-value="toggleOption(opt)" />
                </q-item-section>
                <q-item-section>
                    <q-item-label>{{ opt }}</q-item-label>
                </q-item-section>
            </q-item>
        </template>
    </q-select>
</template>

<script setup lang="ts">
import { BaseDynamicAttribute } from 'src/types/dynamic-attribute';


defineOptions({
    name: 'SelectorAttribute'
});

interface SelectorAttribute extends BaseDynamicAttribute {
    options: any[];
    data: any[];
    multiple?: boolean;
}

const attribute = defineModel<BaseDynamicAttribute>({ type: Object as () => BaseDynamicAttribute, required: true });
</script>

<style scoped></style>
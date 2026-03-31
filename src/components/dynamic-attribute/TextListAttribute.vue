<template>
    <q-select v-model="attribute.data" :label="attribute.label" filled use-input use-chips multiple hide-dropdown-icon
        new-value-mode="add-unique" />
</template>

<script setup lang="ts">
import { BaseDynamicAttribute } from 'src/types/dynamic-attribute';


defineOptions({
    name: 'TextListAttribute'
});

interface TextListAttribute extends BaseDynamicAttribute {
    data: any[];
}

const attribute = defineModel<TextListAttribute>({ type: Object as () => TextListAttribute, required: true });
</script>

<style scoped></style>
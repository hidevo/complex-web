<template>
    <q-item-section avatar v-if="item.icon">
        <q-icon :name="item.icon" :color="item.iconColor" />
    </q-item-section>
    <q-item-section>
        <div class="row items-center no-wrap">
            <div class="text-weight-medium">{{ item.label }}</div>
            <q-badge v-if="item.badge" color="secondary" class="q-ml-xs">
                {{ item.badge }}
            </q-badge>
        </div>
    </q-item-section>
</template>

<script setup lang="ts">
import { MenuItem } from '../types/menu';

defineOptions({
    name: 'MenuMultiLevel'
});

const props = withDefaults(defineProps<{
    item: MenuItem;
}>(), {
});
</script>

<style scoped></style>
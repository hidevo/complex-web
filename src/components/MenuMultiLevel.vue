<template>
    <q-list v-if="menu" padding>
        <q-item-label v-if="headerTitle" header>{{ headerTitle }}</q-item-label>

        <template v-for="(item, index) in menu" :key="itemKey(item, index)">
            <q-item v-if="hasChildren(item) && level == maxLevel" clickable :to="item.page" exact
                active-class="bg-primary text-white" @click="changeMenuPopupTarget($event, item)">
                <VMenuItem :item="item" />

                <q-item-section side>
                    <q-icon name="chevron_right" />
                </q-item-section>
            </q-item>

            <!-- 有子菜单时使用 QExpansionItem -->
            <q-expansion-item v-else-if="hasChildren(item)" :content-inset-level="0.4" :label="item.label"
                :icon="item.icon" :model-value="item.expanded" @update:model-value="handleExpansion(item, $event)"
                expand-icon="keyboard_arrow_down" expand-separator>
                <template #header>
                    <VMenuItem :item="item" />
                </template>

                <!-- 递归调用 MenuMultiLevel 处理子菜单 -->
                <MenuMultiLevel :menu="item.children" :level="level + 1" @item-click="handleItemClick"
                    :max-level="maxLevel" />
            </q-expansion-item>

            <!-- 叶子节点（无子菜单） -->
            <q-item v-else clickable :to="item.page" exact active-class="bg-primary text-white"
                @click="handleItemClick(item)">
                <VMenuItem :item="item" />
            </q-item>
        </template>
    </q-list>

    <q-popup-proxy v-if="level == maxLevel && menuPopupItem?.children" v-model="menuPopupFlag" :target="menuPopupTarget"
        anchor="top right" self="top left">
        <q-card flat bordered class="menu-popup-proxy-card">
            <MenuMultiLevel :menu="menuPopupItem?.children" :header-title="menuPopupItem?.label"
                :max-level="maxLevel + 1" />
        </q-card>
    </q-popup-proxy>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { MenuItem } from '../types/menu';
import VMenuItem from './MenuItem.vue';

defineOptions({
    name: 'MenuMultiLevel'
});

const props = withDefaults(defineProps<{
    menu?: MenuItem[];
    headerTitle?: string;
    level?: number;
    maxLevel?: number;
}>(), {
    level: 1,
    maxLevel: 2
});

const emit = defineEmits<{
    (e: 'item-click', item: MenuItem): void
}>();

// 生成唯一的 key
const itemKey = (item: MenuItem, index?: number) => {
    return item.id || item.label || String(index);
};

// 判断是否有子菜单
const hasChildren = (item: MenuItem) => {
    return item.children && item.children.length > 0;
};

const menuPopupFlag = ref<boolean>(false);
const menuPopupItem = ref<MenuItem>(null);
const menuPopupTarget = ref<HTMLElement | boolean>(true);
const changeMenuPopupTarget = (event: Event, item: MenuItem) => {
    menuPopupFlag.value = false;

    if (menuPopupItem.value?.id !== item.id) {
        menuPopupItem.value = item;
        menuPopupTarget.value = event.currentTarget as HTMLElement;
    }

    setTimeout(() => {
        menuPopupFlag.value = true;
    }, 100);
};


// 处理展开/收起
const handleExpansion = (item: MenuItem, expanded: boolean) => {
    item.expanded = expanded;
};

// 处理菜单项点击
const handleItemClick = (item: MenuItem) => {
    emit('item-click', item);
};
</script>

<style scoped>
.menu-popup-proxy-card {
    min-width: 300px;
}
</style>
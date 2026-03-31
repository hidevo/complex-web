<template>
    <q-tree ref="categoryTreeRef" v-model:ticked="attribute.data" :nodes="categoryTree" node-key="id" label-key="title"
        selected-color="primary" tick-strategy="leaf" accordion>
        <template #default-header="{ node }">
            <div class="row items-center full-width">
                <span>{{ node.title }}</span>
                <q-badge v-if="node.attributeKey" color="grey-5" class="q-ml-sm">
                    {{ node.attributeKey }}({{ node.attributeType }})
                </q-badge>
            </div>
        </template>
    </q-tree>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import CategoryApi from 'src/api/CategoryApi';
import { BaseDynamicAttribute } from 'src/types/dynamic-attribute';
import { QTree, useQuasar } from 'quasar';


defineOptions({
    name: 'CategorySelectorAttribute'
});

interface CategorySelectorAttribute extends BaseDynamicAttribute {
    categoryId: string;
    data: string;
    multiple?: boolean;
}

const $q = useQuasar();

const attribute = defineModel<BaseDynamicAttribute>({ type: Object as () => BaseDynamicAttribute, required: true });

// 加载属性树
const categoryTree = ref<any[]>([]);
const attributeTreeRef = ref<InstanceType<typeof QTree>>();


async function loadAttributeTree() {
    try {
        const result = await CategoryApi.getTree((attribute.value as unknown as CategorySelectorAttribute).categoryId);
        if (!result.err_code) {
            categoryTree.value = result.data || [];
        }
    } catch (error) {
        console.error('加载属性树失败:', error);
    }
}

watch(() => attribute.value.data, (newValue, oldValue) => {
    if ((attribute.value as CategorySelectorAttribute).multiple) {
        return;
    }

    if (Array.isArray(newValue) && newValue.length > 1) {
        attribute.value.data = oldValue;

        $q.notify({ message: `最多选择1个`, color: 'negative' })
    }
});

onMounted(() => {
    loadAttributeTree();
    if (!Array.isArray(attribute.value.data)) {
        attribute.value.data = [];
    }
});
</script>

<style scoped></style>
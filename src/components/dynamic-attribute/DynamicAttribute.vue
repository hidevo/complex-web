<template>
    <q-field v-model="items" label="扩展属性" outlined dense>
        <!-- 主要内容区域：chips + 滚动 -->
        <template v-slot:control>
            <div class="chips-container">
                <template v-for="(item, index) in items" :key="item.attributeId">
                    <q-chip removable clickable color="primary" text-color="white" class="q-ma-xs"
                        @click="showAttributeForm(index)" @remove="removeChip(index)">
                        {{ item.label }}
                    </q-chip>
                </template>
            </div>
        </template>

        <!-- 右侧加号按钮 -->
        <template v-slot:append>
            <q-btn flat dense round icon="add" color="primary" @click="showSelectorDialog">
                <q-tooltip>添加扩展属性</q-tooltip>
            </q-btn>
        </template>
    </q-field>

    <AttributeForm v-model="items[selectedAttributeIndex]" v-model:show="attributeFormState" />

    <!-- 节点选择对话框 -->
    <q-dialog v-model="attributeTreeState" persistent>
        <q-card class="dialog">
            <q-card-section class="row items-center">
                <div class="text-h6">选择扩展属性</div>
            </q-card-section>

            <q-card-section class="q-pa-md">
                <q-tree ref="attributeTreeRef" :nodes="attributeTree" node-key="id" label-key="title"
                    v-model:selected="selectedNodeId" default-expand-all selected-color="primary">
                    <template #default-header="{ node }">
                        <div class="row items-center full-width">
                            <span>{{ node.title }}</span>
                            <q-badge v-if="node.attributeKey" color="grey-5" class="q-ml-sm">
                                <q-icon size="xs" left :name="getAttributeIcon(node.attributeType)" />
                                {{ node.attributeKey }}
                            </q-badge>
                        </div>
                    </template>
                </q-tree>
            </q-card-section>

            <q-card-actions align="right">
                <q-btn flat label="取消" color="grey" v-close-popup />
                <q-btn label="确定" color="primary" @click="confirmSelection" />
            </q-card-actions>
        </q-card>
    </q-dialog>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { DynamicAttributeApi } from 'src/api/CategoryApi';
import { BaseDynamicAttribute } from 'src/types/dynamic-attribute';
import AttributeForm from './AttributeForm.vue';
import { QTree } from 'quasar';

defineOptions({
    name: 'DynamicAttribute'
});

interface Item extends BaseDynamicAttribute {
    enabled: boolean;
}

interface AttributeNode extends Item {
    id: string;
    title: string;
    code?: string;
    children?: AttributeNode[];
}

const items = defineModel({ type: Array as () => Item[], default: () => [] });

// 对话框相关
const attributeTree = ref<AttributeNode[]>([]);
const attributeTreeRef = ref<InstanceType<typeof QTree>>();
const attributeTreeState = ref(false);
const selectedNodeId = ref<string>('');

// 根据属性类型获取对应图标
function getAttributeIcon(attributeType?: string): string {
    if (!attributeType) return '';

    const iconMap: Record<string, string> = {
        'boolean': 'toggle_on',                     // 布尔型 - 复选框
        'text': 'text_fields',                      // 文本 - 文本字段
        'textList': 'format_list_bulleted',         // 文本列表 - 列表
        'textarea': 'short_text',                   // 多行文本 - 多行文本
        'number': 'looks_one',                      // 数字 - 数字
        'selector': 'arrow_drop_down_circle',       // 选择器 - 下拉
        'categorySelector': 'category'              // 分类选择器 - 分类
    };

    return iconMap[attributeType] || 'help_outline'; // 未知类型显示帮助图标
}

// 加载属性树
async function loadAttributeTree() {
    try {
        const result = await DynamicAttributeApi.getTree();
        if (!result.err_code) {
            attributeTree.value = result.data || [];
        }
    } catch (error) {
        console.error('加载属性树失败:', error);
    }
}

// 显示选择器对话框
async function showSelectorDialog() {
    await loadAttributeTree();
    selectedNodeId.value = '';
    attributeTreeState.value = true;
}

// 确认选择
const confirmSelection = () => {
    if (!selectedNodeId.value) {
        return;
    }

    // 获取选中的节点
    const selectedNode = attributeTreeRef.value.getNodeByKey(selectedNodeId.value);
    console.log('node', selectedNode);

    if (selectedNode) {
        // 添加到 items
        items.value.push({
            ...selectedNode,
            enabled: true
        });

        items.value = [...items.value];
    }

    attributeTreeState.value = false;
};

const attributeFormState = ref(false);
const selectedAttributeIndex = ref<number | null>(null);
const showAttributeForm = (index: number) => {
    selectedAttributeIndex.value = index;
    attributeFormState.value = true;
};

// 删除 Chip
const removeChip = (index: number) => {
    items.value.splice(index, 1);
};
</script>

<style scoped>
.chips-container {
    max-height: 8em;
    /* 控制最多显示3行（根据行高调整） */
    overflow-y: auto;
    /* 超过3行自动出现滚动条 */
    padding: 4px 0;
    display: flex;
    flex-wrap: wrap;
    align-content: flex-start;
    gap: 4px;
    width: 100%;
}

.dialog {
    width: 80vw;
    max-width: 400px;
}
</style>
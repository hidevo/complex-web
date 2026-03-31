<template>
    <div class="view-widget-page">
        <q-card>
            <q-card-section>
                <div class="row items-center q-gutter-md">
                    <div class="text-h5">
                        视图&部件管理
                        <q-badge v-if="currentRootNode" color="grey-5" class="q-ml-sm">
                            {{ currentRootNode.title }}
                        </q-badge>
                    </div>
                    <q-space />
                    <q-btn color="primary" label="新增根节点" icon="add" @click="showAddDialog()" />
                    <q-btn color="secondary" icon="swap_horiz" @click="showRootSelectorDialog" class="q-mr-sm" />
                </div>
            </q-card-section>

            <q-card-section>
                <q-tree :nodes="widgetTree" node-key="id" label-key="title" v-model:selected="selectedWidgetId"
                    default-expand-all selected-color="primary" @update:selected="onNodeSelected">
                    <template #default-header="{ node, toggle }">
                        <span>{{ node.title }}</span>
                        <q-badge v-if="node.code" color="grey-5" class="q-ml-sm">
                            {{ node.code }}
                        </q-badge>
                        <q-badge v-if="node.type" color="blue-2" class="q-ml-xs">
                            {{ node.type }}
                        </q-badge>
                        <q-space />
                        <q-btn flat dense round icon="edit" size="sm" @click.stop="showEditDialog(node)"
                            class="q-mr-xs" />
                        <q-btn flat dense round icon="add" size="sm" @click.stop="showAddDialog(node)"
                            class="q-mr-xs" />
                        <q-btn flat dense round icon="delete" size="sm" color="negative"
                            @click.stop="confirmDelete(node)" />
                    </template>
                </q-tree>
            </q-card-section>
        </q-card>

        <!-- 根节点选择对话框 -->
        <q-dialog v-model="rootSelectorDialogVisible" persistent>
            <q-card class="dialog">
                <q-card-section class="row items-center">
                    <div class="text-h6">根节点切换</div>
                    <q-space />
                    <q-btn flat round dense icon="close" v-close-popup />
                </q-card-section>

                <q-card-section class="q-pa-md">
                    <q-table :rows="widgetRoots" :columns="columns" row-key="id" :loading="loadingRoots" flat bordered
                        virtual-scroll :virtual-scroll-sticky-size-start="48" @row-click="selectRootNode">
                        <template #no-data>
                            <div class="full-width row justify-center items-center q-pa-lg">
                                <q-icon name="warning" size="3em" color="grey-5" />
                                <span class="text-grey-7 q-ml-md">暂无数据</span>
                            </div>
                        </template>

                        <template #body-cell-title="props">
                            <q-td :props="props">
                                <div class="row items-center">
                                    <div>{{ props.row.title }}</div>
                                    <q-badge v-if="props.row.code" color="grey-5" class="q-mt-xs">
                                        {{ props.row.code }}
                                    </q-badge>
                                </div>
                            </q-td>
                        </template>

                        <template #body-cell-type="props">
                            <q-td :props="props">
                                <q-badge color="blue-2">
                                    {{ props.row.type || '未知' }}
                                </q-badge>
                            </q-td>
                        </template>

                        <template #body-cell-enable="props">
                            <q-td :props="props">
                                <q-badge :color="props.row.enable !== false ? 'positive' : 'grey'">
                                    {{ props.row.enable !== false ? '启用' : '禁用' }}
                                </q-badge>
                            </q-td>
                        </template>
                    </q-table>
                </q-card-section>
            </q-card>
        </q-dialog>

        <!-- 编辑/新增对话框 -->
        <q-dialog v-model="dialogVisible" persistent>
            <q-card class="dialog">
                <q-card-section>
                    <div class="text-h6">{{ dialogTitle }}</div>
                </q-card-section>

                <q-card-section class="q-pt-none">
                    <q-form @submit="saveWidget">
                        <q-input v-model="formData.title" label="节点标题 *" outlined :rules="[
                            val => !!val || '节点标题不能为空',
                            val => !val || val.length >= 2 || '节点标题至少 2 个字符',
                            val => !val || val.length <= 30 || '节点标题最多 30 个字符'
                        ]" />

                        <q-input v-model="formData.accessCode" label="权限Code" outlined class="q-mt-md" />

                        <q-select v-model="formData.type" label="类型" outlined class="q-mt-md" :options="typeOptions"
                            emit-value map-options option-value="code" option-label="title" />

                        <q-input v-model="formData.remark" label="备注" type="textarea" outlined class="q-mt-md"
                            :rules="[val => !val || val.length <= 200 || '备注最多 200 个字符']" rows="3" />

                        <DynamicAttribute v-model="formData.metadata" />

                        <q-toggle v-model="formData.enable" label="启用" class="q-mt-md" />

                        <q-input v-if="formData.parentId" :model-value="parentWidgetName" label="父节点" outlined readonly
                            class="q-mt-md" />
                    </q-form>
                </q-card-section>

                <q-card-actions align="right">
                    <q-btn flat label="取消" color="grey" v-close-popup />
                    <q-btn label="保存" color="primary" @click="saveWidget" />
                </q-card-actions>
            </q-card>
        </q-dialog>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { ViewWidgetApi } from 'src/api/ViewWidgetApi'
import DynamicAttribute from 'src/components/dynamic-attribute/DynamicAttribute.vue'

const $q = useQuasar()

// 定义组件名称（用于 keep-alive）
defineOptions({
    name: 'ViewWidgetPage'
})

// 数据状态
const widgetTree = ref([])
const selectedWidgetId = ref(null)
const dialogVisible = ref(false)
const isEditMode = ref(false)
const parentWidgetName = ref('')
const rootSelectorDialogVisible = ref(false)
const loadingRoots = ref(false)
const widgetRoots = ref([])
const currentRootNode = ref(null)

// 类型选项
const typeOptions = ref([
    { code: 'App', title: '应用' },
    { code: 'Menu', title: '菜单' },
    { code: 'Page', title: '页面' },
    { code: 'Widget', title: '部件' }
])

// 表格列定义
const columns = ref([
    { name: 'title', label: '节点标题', field: 'title', align: 'left', sortable: true },
    { name: 'code', label: '节点编码', field: 'code', align: 'left' },
    { name: 'type', label: '类型', field: 'type', align: 'center' },
    { name: 'enable', label: '启用', field: 'enable', align: 'center' }
])

// 表单数据
const formData = ref({
    id: null,
    title: '',
    code: '',
    type: '',
    remark: '',
    enable: true,
    parentId: null
})

// 计算属性
const dialogTitle = computed(() => isEditMode.value ? '编辑节点' : '新增节点')

// 加载视图&部件树
async function loadWidgetTree() {
    try {
        const rootId = currentRootNode.value?.id;
        const result = await ViewWidgetApi.getTree(rootId)
        // WsaioAPI 返回格式：{ err_code: 0, err_msg: "", data: [] }
        if (result.err_code) {
            throw new Error(result.err_msg || '加载失败')
        } else {
            widgetTree.value = processTreeData(result.data || [])
        }
    } catch (error) {
        console.error('加载视图&部件树失败:', error)
        $q.notify({
            color: 'negative',
            message: error.message || '加载视图&部件树失败',
            icon: 'warning'
        })
    }
}

// 处理树形数据结构
function processTreeData(data) {
    if (!Array.isArray(data)) return []

    return data.map(node => ({
        ...node,
        expanded: true,
        children: node.children ? processTreeData(node.children) : []
    }))
}

// 节点选中处理
function onNodeSelected(node) {
    selectedWidgetId.value = node
}

// 加载根节点列表（分页查询）
async function loadWidgetRoots() {
    loadingRoots.value = true
    try {
        const params = {
            pageNum: 1,
            pageSize: 100, // 获取较多数据，方便选择
            pageable: true,
            parentId: "00000000-0000-0000-0000-000000000000"
        }
        const result = await ViewWidgetApi.getPage(params)
        // WsaioAPI 返回格式：{ err_code: 0, err_msg: "", data: [] }
        if (result.err_code) {
            throw new Error(result.err_msg || '加载失败')
        } else {
            widgetRoots.value = processTreeData(result.data || [])
        }
    } catch (error) {
        console.error('加载根节点列表失败:', error)
        $q.notify({
            color: 'negative',
            message: error.message || '加载根节点列表失败',
            icon: 'warning'
        })
    } finally {
        loadingRoots.value = false
    }
}

// 显示根节点选择对话框
async function showRootSelectorDialog() {
    await loadWidgetRoots()
    rootSelectorDialogVisible.value = true
}

// 选择根节点
async function selectRootNode(evt, row) {
    currentRootNode.value = row
    await loadWidgetTreeByRoot(row.id)
    rootSelectorDialogVisible.value = false

    $q.notify({
        color: 'positive',
        message: `已切换到根节点：${row.title}`,
        icon: 'check'
    })
}

// 根据指定根节点加载树结构
async function loadWidgetTreeByRoot(rootId) {
    try {
        const result = await ViewWidgetApi.getTree(rootId)
        // WsaioAPI 返回格式：{ err_code: 0, err_msg: "", data: [] }
        if (result.err_code) {
            throw new Error(result.err_msg || '加载失败')
        } else {
            widgetTree.value = processTreeData(result.data || [])

            // 默认展开第一个节点
            if (widgetTree.value.length > 0) {
                selectedWidgetId.value = widgetTree.value[0].id
            }
        }
    } catch (error) {
        console.error('加载视图&部件树失败:', error)
        $q.notify({
            color: 'negative',
            message: error.message || '加载视图&部件树失败',
            icon: 'warning'
        })
    }
}

// 显示新增对话框
function showAddDialog(parentNode = null) {
    isEditMode.value = false
    formData.value = {
        id: null,
        title: '',
        code: '',
        type: '',
        remark: '',
        enable: true,
        parentId: parentNode ? parentNode.id : null
    }

    if (parentNode) {
        parentWidgetName.value = parentNode.title
        if (parentNode.children && parentNode.children.length > 0) {
            formData.value.sort = parentNode.children.length
        }
    } else {
        parentWidgetName.value = ''
    }

    dialogVisible.value = true
}

// 显示编辑对话框
function showEditDialog(node) {
    isEditMode.value = true
    formData.value = {
        ...node,
        enable: node.enable !== undefined ? node.enable : true,
        parentId: node.parentId || null
    }

    // 查找父节点名称
    if (node.parentId) {
        const parentNode = findParentNode(widgetTree.value, node.parentId)
        parentWidgetName.value = parentNode ? parentNode.title : ''
    } else {
        parentWidgetName.value = ''
    }

    dialogVisible.value = true
}

// 查找父节点
function findParentNode(nodes, parentId) {
    for (const node of nodes) {
        if (node.id === parentId) return node
        if (node.children) {
            const found = findParentNode(node.children, parentId)
            if (found) return found
        }
    }
    return null
}

// 保存视图&部件
async function saveWidget() {
    // 简单验证
    if (!formData.value.title) {
        $q.notify({
            color: 'warning',
            message: '请填写节点名称',
            icon: 'warning'
        })
        return
    }

    try {
        let result
        if (isEditMode.value) {
            // 编辑模式
            result = await ViewWidgetApi.editOne(formData.value.id, formData.value)
        } else {
            // 新增模式
            result = await ViewWidgetApi.addOne(formData.value, formData.value.parentId)
        }

        // WsaioAPI 返回格式检查
        if (result.err_code) {
            throw new Error(result.err_msg || '保存失败')
        } else {
            $q.notify({
                color: 'positive',
                message: isEditMode.value ? '更新成功' : '新增成功',
                icon: 'check'
            })
            dialogVisible.value = false
            await loadWidgetTree()
        }
    } catch (error) {
        console.error('保存视图&部件失败:', error)
        $q.notify({
            color: 'negative',
            message: error.message || '保存失败',
            icon: 'warning'
        })
    }
}

// 确认删除
function confirmDelete(node) {
    $q.dialog({
        title: '确认删除',
        message: `确定要删除节点"${node.title}"吗？${node.children && node.children.length > 0 ? '其子节点也将被删除。' : ''}`,
        cancel: true,
        persistent: true,
        ok: {
            label: '删除',
            color: 'negative'
        }
    }).onOk(async () => {
        try {
            const result = await ViewWidgetApi.delOne(node.id)
            if (result.err_code) {
                throw new Error(result.err_msg || '删除失败')
            } else {
                $q.notify({
                    color: 'positive',
                    message: '删除成功',
                    icon: 'check'
                })
                await loadWidgetTree()
            }
        } catch (error) {
            console.error('删除失败:', error)
            $q.notify({
                color: 'negative',
                message: error.message || '删除失败',
                icon: 'warning'
            })
        }
    })
}

// 组件挂载时加载数据
onMounted(async () => {
    await loadWidgetTree()
})
</script>

<style scoped>
.view-widget-page {
    padding: 16px;
}

.q-tree__node {
    padding: 8px 0;
}

.q-tree__node-header {
    padding: 8px 12px;
    border-radius: 4px;
    transition: background-color 0.2s;
}

.q-tree__node-header:hover {
    background-color: rgba(0, 0, 0, 0.04);
}

.dialog {
    width: 100vw;
    max-width: 500px;
}
</style>

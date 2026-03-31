<template>
    <q-page class="flex flex-center column">
        <div>Quasar v{{ $q.version }}</div>

        <img alt="Quasar logo" src="~assets/quasar-logo-vertical.svg" style="width: 200px; height: 200px" />

        <div class="q-mt-lg">
            <q-btn color="primary" label="加载菜单树" icon="refresh" @click="handleFetchMenuTree" :loading="loading" />
        </div>

        <div v-if="message" class="q-mt-md">
            <q-badge :color="messageType === 'success' ? 'positive' : 'negative'">
                {{ message }}
            </q-badge>
        </div>

        <div v-if="menuTree && menuTree.length > 0" class="q-mt-lg">
            <p>菜单树节点数：{{ menuTree.length }}</p>
        </div>
    </q-page>
</template>

<script setup>
import { ref } from 'vue'
import { useAccountStore } from 'stores/account'
import { useAppConfigStore } from 'stores/app-config'

const accountStore = useAccountStore()
const appConfigStore = useAppConfigStore()

const loading = ref(false)
const message = ref('')
const messageType = ref('success')
const menuTree = ref([])

// 手动获取菜单树
async function handleFetchMenuTree() {
    loading.value = true
    message.value = ''

    try {
        const viewWidgetId = appConfigStore.viewWidgetId || 'default'
        const result = await accountStore.fetchMenuTree(viewWidgetId)

        menuTree.value = result
        message.value = '菜单树加载成功，已自动保存到 LocalStorage'
        messageType.value = 'success'

        console.log('菜单树已保存:', result)
    } catch (error) {
        message.value = `加载失败：${error.message}`
        messageType.value = 'negative'
        console.error('加载菜单树失败:', error)
    } finally {
        loading.value = false

        // 3 秒后清除消息
        setTimeout(() => {
            message.value = ''
        }, 3000)
    }
}
</script>

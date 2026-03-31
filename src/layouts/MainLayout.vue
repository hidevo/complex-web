<template>
    <q-layout view="hHh LpR lFf">
        <q-header elevated class="bg-primary text-white" height-hint="98">
            <q-toolbar>
                <q-btn dense flat round icon="menu" @click="leftDrawerOpen = !leftDrawerOpen" />

                <q-toolbar-title style="flex: unset;">
                    <!-- <q-avatar icon="home"> -->
                    <!-- <img src="https://cdn.quasar.dev/logo-v2/svg/logo-mono-white.svg"> -->
                    <!-- </q-avatar> -->
                    Title
                </q-toolbar-title>
            </q-toolbar>
        </q-header>

        <!-- 左侧抽屉菜单 -->
        <q-drawer show-if-above v-model="leftDrawerOpen" side="left" bordered>
            <q-scroll-area class="fit">
                <MenuMultiLevel :menu="menuNodes" />
            </q-scroll-area>
        </q-drawer>

        <q-page-container>
            <q-page style="padding-top: 60px" class="q-pa-md">
                <q-page-sticky position="top" expand class="bg-white text-primary" style="z-index: 1;">
                    <q-toolbar dense>
                        <q-tabs inline-label>
                            <q-route-tab to="/" icon="home" />
                            <!-- <template v-for="(tab, index) in visitedRoutes" :key="tab.page"> -->
                            <!-- <q-route-tab :to="tab.page" :label="tab.label" @click.middle.stop="closeTab(index)" /> -->
                            <!-- </template> -->
                        </q-tabs>
                    </q-toolbar>
                </q-page-sticky>

                <router-view v-slot="{ Component, route }">
                    <keep-alive>
                        <component :is="Component" :key="route.name" />
                    </keep-alive>
                </router-view>
            </q-page>

            <q-page-scroller position="bottom-right" :offset="[18, 18]">
                <q-btn fab icon="keyboard_arrow_up" />
            </q-page-scroller>
        </q-page-container>

        <q-footer elevated class="bg-grey-8 text-white">
            <q-toolbar>
                <q-toolbar-title>
                    <div>footer</div>
                </q-toolbar-title>
            </q-toolbar>
        </q-footer>

    </q-layout>
</template>

<script setup>
import MenuMultiLevel from 'src/components/MenuMultiLevel.vue'
import { ref, computed, onMounted } from 'vue'
import { useAccountStore } from 'stores/account'
import { useAppConfigStore } from 'stores/app-config'

const accountStore = useAccountStore()
const appConfigStore = useAppConfigStore()

const leftDrawerOpen = ref(false)
const expanded = ref([]) // 默认展开的节点 id
const selected = ref('') // 当前选中的节点 id

// 从 Account store 获取菜单树
const menuNodes = computed(() => {
    return accountStore.menuTree || []
})

// 组件挂载时加载菜单
onMounted(async () => {
    try {
        // 先从 LocalStorage 恢复状态（如果已有缓存则直接使用）
        accountStore.reloadFromStorage()

        // 如果已经有菜单树，直接使用
        if (accountStore.menuTree && accountStore.menuTree.length > 0) {
            console.log('从 LocalStorage 加载菜单树')
            expanded.value = [accountStore.menuTree[0].id]
            selected.value = accountStore.menuTree[0].id
            return
        }

        // 如果没有缓存，则从 API 获取
        const viewWidgetId = appConfigStore.viewWidgetId || 'default'
        await accountStore.fetchMenuTree(viewWidgetId)

        // 设置默认展开第一个节点
        if (menuNodes.value.length > 0) {
            expanded.value = [menuNodes.value[0].id]
            selected.value = menuNodes.value[0].id
        }
    } catch (error) {
        console.error('加载菜单失败:', error)
    }
})
</script>

<style scoped>
/* 可选：美化选中效果 */
.q-tree__node--selected>.q-tree__node-header {
    background: rgba(0, 120, 215, 0.1);
}
</style>
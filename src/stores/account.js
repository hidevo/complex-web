import { defineStore, acceptHMRUpdate } from 'pinia'
import { getMenuTree } from 'src/api/MenuApi'

const STORAGE_KEY = 'account_store'

// 从 LocalStorage 加载状态
function loadFromStorage() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored) {
            return JSON.parse(stored)
        }
    } catch (error) {
        console.error('从 LocalStorage 加载失败:', error)
    }
    return null
}

// 保存到 LocalStorage
function saveToStorage(state) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch (error) {
        console.error('保存到 LocalStorage 失败:', error)
    }
}

export const useAccountStore = defineStore('account', {
    state: () => {
        // 尝试从 LocalStorage 恢复状态
        const stored = loadFromStorage()
        return {
            profile: stored?.profile || null,        // 用户信息：{ id, username, nickname, avatar }
            accessScopes: stored?.accessScopes || [],     // 访问权限范围
            menuTree: stored?.menuTree || []          // 菜单树
        }
    },

    getters: {
        getProfile: (state) => state.profile,
        getAccessScopes: (state) => state.accessScopes,
        getMenuTree: (state) => state.menuTree,
        isLoggedIn: (state) => !!state.profile
    },

    actions: {
        // 设置用户信息
        setProfile(profile) {
            this.profile = profile
            saveToStorage(this.$state)
        },

        // 设置访问权限范围
        setAccessScopes(scopes) {
            this.accessScopes = scopes
            saveToStorage(this.$state)
        },

        // 设置菜单树
        setMenuTree(menuTree) {
            this.menuTree = menuTree
            saveToStorage(this.$state)
        },

        // 获取并设置菜单树
        async fetchMenuTree(viewWidgetId) {
            try {
                const response = await getMenuTree(viewWidgetId)
                // 假设 API 返回的数据结构包含 children 字段
                this.menuTree = response.data?.data || []
                // 自动保存到 LocalStorage
                saveToStorage(this.$state)
                return response.data
            } catch (error) {
                console.error('获取菜单树失败:', error)
                throw error
            }
        },

        // 清除账户信息（登出时使用）
        clear() {
            this.profile = null
            this.accessScopes = []
            this.menuTree = []
            localStorage.removeItem(STORAGE_KEY)
        },

        // 从 LocalStorage 重新加载
        reloadFromStorage() {
            const stored = loadFromStorage()
            if (stored) {
                this.profile = stored.profile
                this.accessScopes = stored.accessScopes
                this.menuTree = stored.menuTree
            }
        }
    }
})

if (import.meta.hot) {
    import.meta.hot.accept(acceptHMRUpdate(useAccountStore, import.meta.hot))
}

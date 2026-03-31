import { defineStore, acceptHMRUpdate } from 'pinia'

export const useAppConfigStore = defineStore('appConfig', {
    state: () => ({
        viewWidgetId: '00000000-0000-0000-0001-000000000000' // 视图组件 ID
    }),

    getters: {
        getViewWidgetId: (state) => state.viewWidgetId
    },

    actions: {
        setViewWidgetId(id) {
            this.viewWidgetId = id
        }
    }
})

if (import.meta.hot) {
    import.meta.hot.accept(acceptHMRUpdate(useAppConfigStore, import.meta.hot))
}

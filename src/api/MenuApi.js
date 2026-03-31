import { api } from 'boot/axios'

/**
 * 根据 viewWidgetId 获取菜单树
 * @param {string} id - 视图组件 ID
 * @returns {Promise} 返回菜单树数据
 */
export function getMenuTree(id) {
    return api.get(`/view-widgets/${id}/menu-tree`)
}

/**
 * 根据角色获取菜单列表（备用接口）
 * @returns {Promise} 返回菜单列表
 */
export function listMenuByRoles() {
    return api.get('/auth/menu')
}

// src/api/ViewWidgetApi.js
import { api } from 'boot/axios'

/**
 * 视图&部件 API
 */
export class ViewWidgetApi {
    /**
     * 分页查询视图&部件列表
     * @param {Object} params - 查询参数
     * @returns {Promise}
     */
    static async getPage(params = {}) {
        // 使用 WsaioAPI 标准的分页参数
        const queryParams = {
            pageNum: params.pageNum || 1,
            pageSize: params.pageSize || 10,
            pageable: params.pageable !== false,
            ...params
        }
        const response = await api.get("/view-widgets", { params: queryParams })
        return response.data
    }

    /**
     * 根据 ID 获取单个视图&部件
     * @param {string} id - 视图&部件 ID
     * @returns {Promise}
     */
    static async getOne(id) {
        const response = await api.get("/view-widgets/" + id)
        return response.data
    }

    /**
     * 获取完整的树结构
     * @param {string} id - 根节点 ID（可选）
     * @returns {Promise}
     */
    static async getTree(id = '00000000-0000-0000-0001-000000000000') {
        const url = `/view-widgets/${id}/tree`
        const response = await api.get(url)
        return response.data
    }

    /**
     * 新增视图&部件节点
     * @param {Object} data - 视图&部件数据
     * @param {string} parentId - 父节点 ID（可选）
     * @returns {Promise}
     */
    static async addOne(data, parentId) {
        // 如果提供了 parentId，通过 URL 参数传入
        const params = {}
        if (parentId) {
            params.parentId = parentId
        }
        const response = await api.post("/view-widgets", data, { params })
        return response.data
    }

    /**
     * 修改视图&部件数据
     * @param {string} id - 视图&部件 ID
     * @param {Object} data - 视图&部件数据
     * @returns {Promise}
     */
    static async editOne(id, data) {
        const response = await api.put(`/view-widgets/${id}`, data)
        return response.data
    }

    /**
     * 根据 ID 删除视图&部件
     * @param {string} id - 视图&部件 ID
     * @returns {Promise}
     */
    static async delOne(id) {
        const response = await api.delete(`/view-widgets/${id}`)
        return response.data
    }
}

export default ViewWidgetApi

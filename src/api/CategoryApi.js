// src/api/CategoryApi.js
import { api } from 'boot/axios'

/**
 * 类别分类 API
 */
export class CategoryApi {
    /**
     * 分页查询类别列表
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
        const response = await api.get("/categories", { params: queryParams })
        return response.data
    }

    /**
     * 根据 ID 获取单个类别
     * @param {string} id - 类别 ID
     * @returns {Promise}
     */
    static async getOne(id) {
        const response = await api.get("/categories/" + id)
        return response.data
    }

    /**
     * 获取完整的树结构
     * @param {string} id - 根节点 ID（可选）
     * @returns {Promise}
     */
    static async getTree(id = '00000000-0000-0000-0001-000000000002') {
        const url = `/categories/${id}/tree`
        const response = await api.get(url)
        return response.data
    }

    /**
     * 新增类别节点
     * @param {Object} data - 类别数据
     * @param {string} parentId - 父类别 ID（可选）
     * @returns {Promise}
     */
    static async addOne(data, parentId) {
        // 如果提供了 parentId，通过 URL 参数传入
        const params = {}
        if (parentId) {
            params.parentId = parentId
        }
        const response = await api.post("/categories", data, { params })
        return response.data
    }

    /**
     * 修改类别数据
     * @param {string} id - 类别 ID
     * @param {Object} data - 类别数据
     * @returns {Promise}
     */
    static async editOne(id, data) {
        const response = await api.put(`/categories/${id}`, data)
        return response.data
    }

    /**
     * 根据 ID 删除类别
     * @param {string} id - 类别 ID
     * @returns {Promise}
     */
    static async delOne(id) {
        const response = await api.delete(`/categories/${id}`)
        return response.data
    }
}

/**
 * 扩展属性 API
 */
export class DynamicAttributeApi {
    /**
     * 获取完整的树结构
     * @param {string} id - 根节点 ID（可选）
     * @returns {Promise}
     */
    static async getTree(id = '00000000-0000-0000-0001-000000000020') {
        const url = `/dynamic-attributes/${id}/tree`
        const response = await api.get(url)
        return response.data
    }
}

export default CategoryApi

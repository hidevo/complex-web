// src/types/category.ts

/**
 * 类别分类 VO（根据 WsaioAPI 文档定义）
 */
export interface Category {
    meta?: any;                           // 元数据
    id: string;                           // 类别 ID
    title: string;                        // 类别标题（必填，2-30 字符）
    code?: string;                        // 类别编码
    remark?: string;                      // 备注（最大 200 字符）
    metadata?: any[];                     // 动态属性数组
    enable?: boolean;                     // 是否启用
    children?: Category[];                // 子类别（树形结构）
    // 前端扩展字段
    expanded?: boolean;                   // 是否展开（前端使用）
    selected?: boolean;                   // 是否选中（前端使用）
}

/**
 * 类别查询参数
 */
export interface CategoryQueryParams {
    pageNum?: number;                     // 当前页
    pageSize?: number;                    // 每页大小
    pageable?: boolean;                   // 是否分页
    title?: string;                       // 标题筛选
    type?: string;                        // 类型筛选
    status?: string;                      // 状态筛选
    startTime?: number;                   // 开始时间戳
    endTime?: number;                     // 结束时间戳
    parentId?: string;                    // 父 ID
    nodeGroup?: string;                   // 节点组
}

/**
 * 类别新增请求体
 */
export interface CategoryInsertAction {
    meta?: any;
    id?: string;
    title: string;                        // 必填
    code?: string;
    remark?: string;
    metadata?: any[];
    enable?: boolean;
    children?: CategoryInsertAction[];
}

/**
 * 类别更新请求体
 */
export interface CategoryUpdateAction {
    meta?: any;
    id?: string;
    title?: string;
    code?: string;
    remark?: string;
    metadata?: any[];
    enable?: boolean;
    children?: CategoryUpdateAction[];
}

/**
 * API 响应结构
 */
export interface CategoryResponse {
    err_code: number;
    err_msg: string;
    data?: Category | Category[];
    id?: string;                          // 新增时返回 ID
}

export interface CategoryTreeResponse {
    err_code: number;
    err_msg: string;
    data: Category[];                     // 树形数据
}

export interface CategoryPageResponse {
    err_code: number;
    err_msg: string;
    data: Category[];                     // 列表数据
    total?: number;                       // 总数
    pageNum?: number;                     // 当前页
    pageSize?: number;                    // 每页大小
}

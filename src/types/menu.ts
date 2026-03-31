// types/menu.ts
export interface MenuItem {
    id: string;            // 菜单项 ID
    parentId?: string;     // 父菜单项 ID
    label: string;         // 标题
    code?: string;         // 编码
    icon?: string;         // 图标
    iconColor?: string;    // 图标颜色
    badge?: string;        // 徽标
    page?: string;         // 路由跳转
    children?: MenuItem[]; // 子菜单（支持无限嵌套）
    expanded?: boolean;    // 默认是否展开
}
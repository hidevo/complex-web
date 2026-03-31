const routes = [
    {
        path: '/',
        component: () => import('layouts/MainLayout.vue'),
        children: [
            { path: '', component: () => import('pages/IndexPage.vue') },
            {
                path: '/category',
                name: 'category',
                component: () => import('pages/CategoryPage.vue'),
                meta: { title: '类别分类管理' }
            },
            {
                path: '/view-widget',
                name: 'ViewWidget',
                component: () => import('pages/ViewWidgetPage.vue'),
                meta: { title: '视图&部件管理' }
            },
        ],
    },

    // Always leave this as last one,
    // but you can also remove it
    {
        path: '/:catchAll(.*)*',
        component: () => import('pages/ErrorNotFound.vue'),
    },
]

export default routes

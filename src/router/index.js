import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/Login.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/auth/Register.vue'),
    meta: { requiresGuest: true }
  },
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'DashboardHome',
        component: () => import('@/views/Dashboard.vue')
      },
      {
        path: 'users',
        name: 'Users',
        component: () => import('@/views/users/UserList.vue'),
        meta: { permission: 'user:read' }
      },
      {
        path: 'users/create',
        name: 'CreateUser',
        component: () => import('@/views/users/CreateUser.vue'),
        meta: { permission: 'user:create' }
      },
      {
        path: 'users/:id',
        name: 'UserDetail',
        component: () => import('@/views/users/UserDetail.vue'),
        meta: { permission: 'user:read' }
      },
      {
        path: 'roles',
        name: 'Roles',
        component: () => import('@/views/roles/RoleList.vue'),
        meta: { permission: 'role:read' }
      },
      {
        path: 'roles/create',
        name: 'CreateRole',
        component: () => import('@/views/roles/CreateRole.vue'),
        meta: { permission: 'role:create' }
      },
      {
        path: 'roles/:id',
        name: 'RoleDetail',
        component: () => import('@/views/roles/RoleDetail.vue'),
        meta: { permission: 'role:read' }
      },
      {
        path: 'monitor',
        name: 'MonitorOverview',
        component: () => import('@/views/monitor/MonitorOverview.vue'),
        meta: { permission: 'monitor:read' }
      },
      {
        path: 'monitor/nodes',
        name: 'NodeList',
        component: () => import('@/views/monitor/NodeList.vue'),
        meta: { permission: 'monitor:read' }
      },
      {
        path: 'monitor/node/:ip',
        name: 'NodeDetail',
        component: () => import('@/views/monitor/NodeDetail.vue'),
        meta: { permission: 'monitor:read' }
      },
      {
        path: 'alerts',
        name: 'AlertList',
        component: () => import('@/views/alerts/AlertList.vue'),
        meta: { permission: 'alert:read' }
      },
      {
        path: 'alerts/rules',
        name: 'AlertRules',
        component: () => import('@/views/alerts/AlertRules.vue'),
        meta: { permission: 'alert:manage' }
      },
      {
        path: 'alerts/rules/create',
        name: 'CreateAlertRule',
        component: () => import('@/views/alerts/CreateAlertRule.vue'),
        meta: { permission: 'alert:manage' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login')
    return
  }
  
  if (to.meta.requiresGuest && authStore.isAuthenticated) {
    next('/dashboard')
    return
  }
  
  // DashboardHome 不需要权限检查
  if (to.meta.permission && to.name !== 'DashboardHome' && !authStore.hasPermission(to.meta.permission)) {
    // 使用 next 而不是直接跳转，避免循环
    next('/dashboard')
    // 延迟显示消息，避免在路由跳转过程中被阻断
    setTimeout(() => {
      console.warn('您没有访问该页面的权限')
    }, 100)
    return
  }
  
  next()
})

export default router
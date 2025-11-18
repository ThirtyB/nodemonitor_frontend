<template>
  <n-layout has-sider>
    <n-layout-sider
      bordered
      collapse-mode="width"
      :collapsed-width="64"
      :width="240"
      :collapsed="collapsed"
      show-trigger
      @collapse="collapsed = true"
      @expand="collapsed = false"
    >
      <div class="logo">
        <h2 v-if="!collapsed">NodeMonitor</h2>
        <h2 v-else>NM</h2>
      </div>
      
      <n-menu
        :collapsed="collapsed"
        :collapsed-width="64"
        :collapsed-icon-size="22"
        :options="menuOptions"
        :value="currentRoute"
        @update:value="handleMenuSelect"
      />
    </n-layout-sider>
    
    <n-layout>
      <n-layout-header bordered class="header">
        <div class="header-content">
          <div class="header-left">
            <n-breadcrumb>
              <n-breadcrumb-item v-for="item in breadcrumbs" :key="item.path">
                {{ item.label }}
              </n-breadcrumb-item>
            </n-breadcrumb>
          </div>
          
          <div class="header-right">
            <n-dropdown
              trigger="click"
              :options="userMenuOptions"
              @select="handleUserMenuSelect"
            >
              <n-button text>
                <n-space align="center">
                  <n-avatar round>
                    {{ userStore.user?.username?.charAt(0)?.toUpperCase() }}
                  </n-avatar>
                  <span>{{ userStore.user?.username }}</span>
                  <n-icon><ChevronDown /></n-icon>
                </n-space>
              </n-button>
            </n-dropdown>
          </div>
        </div>
      </n-layout-header>
      
      <n-layout-content content-style="padding: 24px;">
        <router-view />
      </n-layout-content>
    </n-layout>
  </n-layout>
</template>

<script setup>
import { ref, computed, h } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useMessage } from 'naive-ui'
import { useAuthStore } from '@/stores/auth'
import {
  GridOutline,
  PeopleOutline,
  ShieldCheckmarkOutline,
  LogOutOutline,
  PersonOutline as PersonIcon,
  ChevronDown,
  BarChartOutline,
  NotificationsOutline,
  ServerOutline,
  ListOutline
} from '@vicons/ionicons5'

const router = useRouter()
const route = useRoute()
const message = useMessage()
const userStore = useAuthStore()

const collapsed = ref(false)

const currentRoute = computed(() => route.name)

const breadcrumbs = computed(() => {
  const matched = route.matched.filter(item => item.meta && item.meta.title)
  return matched.map(item => ({
    path: item.path,
    label: item.meta.title
  }))
})

const menuOptions = computed(() => [
  {
    label: '仪表盘',
    key: 'DashboardHome',
    icon: () => h(GridOutline)
  },
  {
    label: '系统监控',
    key: 'MonitorOverview',
    icon: () => h(BarChartOutline),
    children: [
      {
        label: '监控总览',
        key: 'MonitorOverview'
      },
      {
        label: '节点列表',
        key: 'NodeList'
      }
    ]
  },
  {
    label: '告警管理',
    key: 'AlertList',
    icon: () => h(NotificationsOutline),
    children: [
      {
        label: '告警列表',
        key: 'AlertList'
      },
      {
        label: '告警规则',
        key: 'AlertRules'
      },
      {
        label: '创建规则',
        key: 'CreateAlertRule'
      }
    ]
  },
  {
    label: '用户管理',
    key: 'Users',
    icon: () => h(PeopleOutline),
    children: [
      {
        label: '用户列表',
        key: 'Users'
      },
      {
        label: '创建用户',
        key: 'CreateUser'
      }
    ]
  },
  {
    label: '权限管理',
    key: 'Roles',
    icon: () => h(ShieldCheckmarkOutline),
    children: [
      {
        label: '角色列表',
        key: 'Roles'
      },
      {
        label: '创建角色',
        key: 'CreateRole'
      }
    ]
  }
])

const userMenuOptions = [
  {
    label: '个人资料',
    key: 'profile',
    icon: () => h(PersonIcon)
  },
  {
    type: 'divider'
  },
  {
    label: '退出登录',
    key: 'logout',
    icon: () => h(LogOutOutline)
  }
]

const handleMenuSelect = (key) => {
  // 检查权限
  const route = router.getRoutes().find(r => r.name === key)
  if (route?.meta?.permission && !userStore.hasPermission(route.meta.permission)) {
    message.warning('您没有访问该页面的权限')
    return
  }
  router.push({ name: key })
}

const handleUserMenuSelect = (key) => {
  if (key === 'logout') {
    userStore.logout()
    message.success('已退出登录')
    router.push('/login')
  } else if (key === 'profile') {
    router.push('/profile')
  }
}
</script>

<style scoped>
.logo {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid var(--n-border-color);
  margin-bottom: 8px;
}

.logo h2 {
  margin: 0;
  color: var(--n-text-color);
  font-weight: 600;
}

.header {
  height: 64px;
  padding: 0 24px;
  display: flex;
  align-items: center;
}

.header-content {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  flex: 1;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}
</style>
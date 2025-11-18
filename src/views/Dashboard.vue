<template>
  <div class="dashboard">
    <n-space vertical size="large">
      <n-card title="欢迎使用 NodeMonitor">
        <n-space>
          <n-statistic label="系统状态" value="运行中">
            <template #prefix>
              <n-icon color="#18a058">
                <CheckmarkCircle />
              </n-icon>
            </template>
          </n-statistic>
          <n-statistic label="当前用户" :value="authStore.user?.username">
            <template #prefix>
              <n-icon color="#2080f0">
                <PersonOutline />
              </n-icon>
            </template>
          </n-statistic>
          <n-statistic label="用户角色" :value="authStore.user?.role?.name">
            <template #prefix>
              <n-icon color="#f0a020">
                <ShieldCheckmarkOutline />
              </n-icon>
            </template>
          </n-statistic>
        </n-space>
      </n-card>

      <n-card title="调试信息">
        <n-descriptions :column="1" bordered>
          <n-descriptions-item label="用户名">
            {{ authStore.user?.username || '未加载' }}
          </n-descriptions-item>
          <n-descriptions-item label="角色">
            {{ authStore.user?.role?.name || '未加载' }}
          </n-descriptions-item>
          <n-descriptions-item label="权限原始数据">
            <n-code :code="JSON.stringify(authStore.user?.role?.permissions, null, 2)" language="json" />
          </n-descriptions-item>
          <n-descriptions-item label="解析后的权限">
            <n-space vertical>
              <n-text v-if="!authStore.user?.role?.permissions" depth="3">
                无权限信息
              </n-text>
              <n-tag
                v-for="permission in getPermissions(authStore.user?.role?.permissions)"
                :key="permission"
                size="small"
                type="info"
              >
                {{ permission }}
              </n-tag>
            </n-space>
          </n-descriptions-item>
          <n-descriptions-item label="权限检查测试">
            <n-space vertical>
              <n-space>
                <n-text>user:read:</n-text>
                <n-tag :type="authStore.hasPermission('user:read') ? 'success' : 'error'">
                  {{ authStore.hasPermission('user:read') ? '有权限' : '无权限' }}
                </n-tag>
              </n-space>
              <n-space>
                <n-text>user:create:</n-text>
                <n-tag :type="authStore.hasPermission('user:create') ? 'success' : 'error'">
                  {{ authStore.hasPermission('user:create') ? '有权限' : '无权限' }}
                </n-tag>
              </n-space>
              <n-space>
                <n-text>role:read:</n-text>
                <n-tag :type="authStore.hasPermission('role:read') ? 'success' : 'error'">
                  {{ authStore.hasPermission('role:read') ? '有权限' : '无权限' }}
                </n-tag>
              </n-space>
              <n-space>
                <n-text>role:create:</n-text>
                <n-tag :type="authStore.hasPermission('role:create') ? 'success' : 'error'">
                  {{ authStore.hasPermission('role:create') ? '有权限' : '无权限' }}
                </n-tag>
              </n-space>
              <n-space>
                <n-text>monitor:read:</n-text>
                <n-tag :type="authStore.hasPermission('monitor:read') ? 'success' : 'error'">
                  {{ authStore.hasPermission('monitor:read') ? '有权限' : '无权限' }}
                </n-tag>
              </n-space>
              <n-space>
                <n-text>alert:read:</n-text>
                <n-tag :type="authStore.hasPermission('alert:read') ? 'success' : 'error'">
                  {{ authStore.hasPermission('alert:read') ? '有权限' : '无权限' }}
                </n-tag>
              </n-space>
              <n-space>
                <n-text>alert:manage:</n-text>
                <n-tag :type="authStore.hasPermission('alert:manage') ? 'success' : 'error'">
                  {{ authStore.hasPermission('alert:manage') ? '有权限' : '无权限' }}
                </n-tag>
              </n-space>
            </n-space>
          </n-descriptions-item>
          <n-descriptions-item label="认证状态">
            <n-tag :type="authStore.isAuthenticated ? 'success' : 'error'">
              {{ authStore.isAuthenticated ? '已认证' : '未认证' }}
            </n-tag>
          </n-descriptions-item>
        </n-descriptions>
      </n-card>

      <n-grid x-gap="12" y-gap="12" cols="1 s:2 m:3 l:4">
        <n-grid-item>
          <n-card title="用户管理" hoverable>
            <template #header-extra>
              <n-button 
                type="primary" 
                @click="$router.push('/dashboard/users')"
                :disabled="!authStore.hasPermission('user:read')"
              >
                管理
              </n-button>
            </template>
            <p>管理系统用户，包括创建、编辑、删除用户等操作。</p>
            <n-text v-if="!authStore.hasPermission('user:read')" depth="3" type="warning">
              您没有查看用户列表的权限
            </n-text>
          </n-card>
        </n-grid-item>
        
        <n-grid-item>
          <n-card title="权限管理" hoverable>
            <template #header-extra>
              <n-button 
                type="primary" 
                @click="$router.push('/dashboard/roles')"
                :disabled="!authStore.hasPermission('role:read')"
              >
                管理
              </n-button>
            </template>
            <p>管理系统角色和权限，配置用户访问权限。</p>
            <n-text v-if="!authStore.hasPermission('role:read')" depth="3" type="warning">
              您没有查看角色列表的权限
            </n-text>
          </n-card>
        </n-grid-item>
        
        <n-grid-item>
          <n-card title="系统监控" hoverable>
            <template #header-extra>
              <n-button type="primary" disabled>
                即将上线
              </n-button>
            </template>
            <p>实时监控系统资源使用情况，包括CPU、内存、磁盘等。</p>
          </n-card>
        </n-grid-item>
        
        <n-grid-item>
          <n-card title="系统监控" hoverable>
            <template #header-extra>
              <n-button 
                type="primary" 
                @click="$router.push('/dashboard/monitor')"
                :disabled="!authStore.hasPermission('monitor:read')"
              >
                监控
              </n-button>
            </template>
            <p>实时监控系统资源使用情况，包括CPU、内存、磁盘等。</p>
            <n-text v-if="!authStore.hasPermission('monitor:read')" depth="3" type="warning">
              您没有查看监控数据的权限
            </n-text>
          </n-card>
        </n-grid-item>
        
        <n-grid-item>
          <n-card title="告警管理" hoverable>
            <template #header-extra>
              <n-button 
                type="primary" 
                @click="$router.push('/dashboard/alerts')"
                :disabled="!authStore.hasPermission('alert:read')"
              >
                告警
              </n-button>
            </template>
            <p>配置和管理系统告警规则，及时获取异常通知。</p>
            <n-text v-if="!authStore.hasPermission('alert:read')" depth="3" type="warning">
              您没有查看告警信息的权限
            </n-text>
          </n-card>
        </n-grid-item>
      </n-grid>
    </n-space>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import {
  CheckmarkCircle,
  PersonOutline,
  ShieldCheckmarkOutline
} from '@vicons/ionicons5'

const authStore = useAuthStore()

const getPermissions = (permissions) => {
  if (!permissions) return []
  
  // 如果权限是 "all"，返回所有可能的权限
  if (permissions === 'all') {
    return [
      'user:read', 'user:create', 'user:update', 'user:delete',
      'role:read', 'role:create', 'role:update', 'role:delete',
      'monitor:read', 'alert:read', 'alert:manage'
    ]
  }
  
  try {
    return typeof permissions === 'string' 
      ? permissions.split(',').filter(p => p.trim())
      : permissions
  } catch {
    return []
  }
}

onMounted(() => {
  if (!authStore.user) {
    authStore.fetchUser()
  }
})
</script>

<style scoped>
.dashboard {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
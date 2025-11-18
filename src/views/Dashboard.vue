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

      <n-grid x-gap="12" y-gap="12" cols="1 s:2 m:3 l:4">
        <n-grid-item>
          <n-card title="用户管理" hoverable>
            <template #header-extra>
              <n-button type="primary" @click="$router.push('/dashboard/users')">
                管理
              </n-button>
            </template>
            <p>管理系统用户，包括创建、编辑、删除用户等操作。</p>
          </n-card>
        </n-grid-item>
        
        <n-grid-item>
          <n-card title="权限管理" hoverable>
            <template #header-extra>
              <n-button type="primary" @click="$router.push('/dashboard/roles')">
                管理
              </n-button>
            </template>
            <p>管理系统角色和权限，配置用户访问权限。</p>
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
          <n-card title="告警管理" hoverable>
            <template #header-extra>
              <n-button type="primary" disabled>
                即将上线
              </n-button>
            </template>
            <p>配置和管理系统告警规则，及时获取异常通知。</p>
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
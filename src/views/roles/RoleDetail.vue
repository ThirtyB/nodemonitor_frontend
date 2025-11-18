<template>
  <div class="role-detail">
    <n-card v-if="loading" title="角色详情">
      <n-skeleton height="200px" :sharp="false" />
    </n-card>
    
    <n-card v-else-if="error" title="错误">
      <n-result status="error" :title="error">
        <template #footer>
          <n-button @click="$router.go(-1)">返回</n-button>
        </template>
      </n-result>
    </n-card>
    
    <n-card v-else-if="role" title="角色详情">
      <template #header-extra>
        <n-space>
          <n-button @click="$router.go(-1)">
            返回
          </n-button>
          <n-button type="primary" @click="editRole">
            编辑
          </n-button>
        </n-space>
      </template>
      
      <n-descriptions :column="1" bordered>
        <n-descriptions-item label="ID">
          {{ role.id }}
        </n-descriptions-item>
        <n-descriptions-item label="角色名称">
          <n-tag :type="getRoleTagType(role.name)">
            {{ role.name }}
          </n-tag>
        </n-descriptions-item>
        <n-descriptions-item label="角色描述">
          {{ role.description || '-' }}
        </n-descriptions-item>
        <n-descriptions-item label="创建时间">
          {{ formatDate(role.created_at) }}
        </n-descriptions-item>
        <n-descriptions-item label="更新时间">
          {{ role.updated_at ? formatDate(role.updated_at) : '-' }}
        </n-descriptions-item>
      </n-descriptions>
      
      <n-divider />
      
      <n-card title="权限列表" size="small">
        <n-space vertical>
          <n-text depth="3">该角色拥有的权限</n-text>
          
          <n-collapse>
            <n-collapse-item 
              v-for="(category, key) in permissionCategories" 
              :key="key"
              :title="category.title" 
              :name="key"
            >
              <n-grid x-gap="12" y-gap="8" cols="1 s:2 m:3">
                <n-grid-item 
                  v-for="permission in category.permissions" 
                  :key="permission.value"
                >
                  <n-tag
                    :type="hasPermission(permission.value) ? 'success' : 'default'"
                    size="medium"
                  >
                    <template #icon>
                      <n-icon>
                        <component :is="permission.icon" />
                      </n-icon>
                    </template>
                    {{ permission.label }}
                  </n-tag>
                </n-grid-item>
              </n-grid>
            </n-collapse-item>
          </n-collapse>
          
          <n-alert v-if="!role.permissions || getPermissions(role.permissions).length === 0" type="info">
            该角色暂无权限配置
          </n-alert>
        </n-space>
      </n-card>
    </n-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useMessage } from 'naive-ui'
import { useRoleStore } from '@/stores/role'
import {
  EyeOutline,
  CreateOutline,
  PencilOutline,
  TrashOutline,
  BarChartOutline,
  NotificationsOutline,
  SettingsOutline
} from '@vicons/ionicons5'

const router = useRouter()
const route = useRoute()
const message = useMessage()
const roleStore = useRoleStore()

const loading = ref(true)
const error = ref('')
const role = ref(null)

const permissionCategories = computed(() => ({
  user: {
    title: '用户管理权限',
    permissions: [
      { label: '查看用户', value: 'user:read', icon: EyeOutline },
      { label: '创建用户', value: 'user:create', icon: CreateOutline },
      { label: '更新用户', value: 'user:update', icon: PencilOutline },
      { label: '删除用户', value: 'user:delete', icon: TrashOutline }
    ]
  },
  role: {
    title: '角色管理权限',
    permissions: [
      { label: '查看角色', value: 'role:read', icon: EyeOutline },
      { label: '创建角色', value: 'role:create', icon: CreateOutline },
      { label: '更新角色', value: 'role:update', icon: PencilOutline },
      { label: '删除角色', value: 'role:delete', icon: TrashOutline }
    ]
  },
  monitor: {
    title: '系统监控权限',
    permissions: [
      { label: '查看监控数据', value: 'monitor:read', icon: BarChartOutline },
      { label: '查看告警信息', value: 'alert:read', icon: NotificationsOutline },
      { label: '管理告警规则', value: 'alert:manage', icon: SettingsOutline }
    ]
  }
}))

const getRoleTagType = (roleName) => {
  const typeMap = {
    'admin': 'error',
    'manager': 'warning',
    'user': 'info'
  }
  return typeMap[roleName] || 'default'
}

const getPermissions = (permissions) => {
  if (!permissions) return []
  try {
    return typeof permissions === 'string' 
      ? permissions.split(',').filter(p => p.trim())
      : permissions
  } catch {
    return []
  }
}

const hasPermission = (permission) => {
  const permissions = getPermissions(role.value?.permissions)
  return permissions.includes(permission)
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString()
}

const editRole = () => {
  router.push(`/dashboard/roles/${route.params.id}/edit`)
}

const fetchRole = async () => {
  loading.value = true
  error.value = ''
  
  const result = await roleStore.getRole(route.params.id)
  
  if (result.success) {
    role.value = result.data
  } else {
    error.value = result.error
    message.error(result.error)
  }
  
  loading.value = false
}

onMounted(() => {
  fetchRole()
})
</script>

<style scoped>
.role-detail {
  max-width: 800px;
  margin: 0 auto;
}
</style>
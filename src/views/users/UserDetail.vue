<template>
  <div class="user-detail">
    <n-card v-if="loading" title="用户详情">
      <n-skeleton height="200px" :sharp="false" />
    </n-card>
    
    <n-card v-else-if="error" title="错误">
      <n-result status="error" :title="error">
        <template #footer>
          <n-button @click="$router.go(-1)">返回</n-button>
        </template>
      </n-result>
    </n-card>
    
    <n-card v-else-if="user" title="用户详情">
      <template #header-extra>
        <n-space>
          <n-button @click="$router.go(-1)">
            返回
          </n-button>
          <n-button type="primary" @click="editUser">
            编辑
          </n-button>
        </n-space>
      </template>
      
      <n-descriptions :column="2" bordered>
        <n-descriptions-item label="ID">
          {{ user.id }}
        </n-descriptions-item>
        <n-descriptions-item label="用户名">
          {{ user.username }}
        </n-descriptions-item>
        <n-descriptions-item label="邮箱">
          {{ user.email }}
        </n-descriptions-item>
        <n-descriptions-item label="姓名">
          {{ user.full_name || '-' }}
        </n-descriptions-item>
        <n-descriptions-item label="角色">
          <n-tag :type="getRoleTagType(user.role?.name)">
            {{ user.role?.name || '-' }}
          </n-tag>
        </n-descriptions-item>
        <n-descriptions-item label="状态">
          <n-tag :type="user.is_active ? 'success' : 'error'">
            {{ user.is_active ? '激活' : '禁用' }}
          </n-tag>
        </n-descriptions-item>
        <n-descriptions-item label="创建时间">
          {{ formatDate(user.created_at) }}
        </n-descriptions-item>
        <n-descriptions-item label="更新时间">
          {{ user.updated_at ? formatDate(user.updated_at) : '-' }}
        </n-descriptions-item>
        <n-descriptions-item label="最后登录">
          {{ user.last_login ? formatDate(user.last_login) : '-' }}
        </n-descriptions-item>
      </n-descriptions>
      
      <n-divider />
      
      <n-card v-if="user.role" title="角色信息" size="small">
        <n-descriptions :column="1" bordered>
          <n-descriptions-item label="角色名称">
            {{ user.role.name }}
          </n-descriptions-item>
          <n-descriptions-item label="角色描述">
            {{ user.role.description || '-' }}
          </n-descriptions-item>
          <n-descriptions-item label="权限列表">
            <n-space>
              <n-tag
                v-for="permission in getPermissions(user.role.permissions)"
                :key="permission"
                size="small"
                type="info"
              >
                {{ permission }}
              </n-tag>
              <span v-if="!user.role.permissions">无权限</span>
            </n-space>
          </n-descriptions-item>
        </n-descriptions>
      </n-card>
    </n-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useMessage } from 'naive-ui'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const message = useMessage()
const userStore = useUserStore()

const loading = ref(true)
const error = ref('')
const user = ref(null)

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

const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString()
}

const editUser = () => {
  router.push(`/dashboard/users/${route.params.id}/edit`)
}

const fetchUser = async () => {
  loading.value = true
  error.value = ''
  
  const result = await userStore.getUser(route.params.id)
  
  if (result.success) {
    user.value = result.data
  } else {
    error.value = result.error
    message.error(result.error)
  }
  
  loading.value = false
}

onMounted(() => {
  fetchUser()
})
</script>

<style scoped>
.user-detail {
  max-width: 800px;
  margin: 0 auto;
}
</style>
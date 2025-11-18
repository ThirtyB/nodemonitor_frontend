<template>
  <div class="user-list">
    <n-card title="用户管理">
      <template #header-extra>
        <n-space>
          <n-button type="primary" @click="$router.push('/dashboard/users/create')">
            创建用户
          </n-button>
          <n-button @click="refreshUsers">
            刷新
          </n-button>
        </n-space>
      </template>
      
      <n-space vertical size="large">
        <n-space>
          <n-input
            v-model:value="searchText"
            placeholder="搜索用户名或邮箱"
            clearable
            style="width: 300px"
            @input="handleSearch"
          />
        </n-space>
        
        <n-data-table
          :columns="columns"
          :data="filteredUsers"
          :loading="userStore.loading"
          :pagination="pagination"
          @update:page="handlePageChange"
        />
      </n-space>
    </n-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, h } from 'vue'
import { useRouter } from 'vue-router'
import { useMessage, useDialog } from 'naive-ui'
import { useUserStore } from '@/stores/user'
import { useAuthStore } from '@/stores/auth'
import {
  EyeOutline,
  CreateOutline,
  TrashOutline,
  CheckmarkCircle,
  CloseCircle
} from '@vicons/ionicons5'

const router = useRouter()
const message = useMessage()
const dialog = useDialog()
const userStore = useUserStore()
const authStore = useAuthStore()

const searchText = ref('')
const pagination = ref({
  page: 1,
  pageSize: 10,
  itemCount: 0,
  showSizePicker: true,
  pageSizes: [10, 20, 50]
})

const filteredUsers = computed(() => {
  if (!searchText.value) return userStore.users
  
  return userStore.users.filter(user => 
    user.username.toLowerCase().includes(searchText.value.toLowerCase()) ||
    user.email.toLowerCase().includes(searchText.value.toLowerCase())
  )
})

const columns = [
  {
    title: 'ID',
    key: 'id',
    width: 80
  },
  {
    title: '用户名',
    key: 'username',
    render: (row) => h('span', row.username)
  },
  {
    title: '邮箱',
    key: 'email',
    render: (row) => h('span', row.email)
  },
  {
    title: '姓名',
    key: 'full_name',
    render: (row) => h('span', row.full_name || '-')
  },
  {
    title: '角色',
    key: 'role',
    render: (row) => h('span', row.role?.name || '-')
  },
  {
    title: '状态',
    key: 'is_active',
    render: (row) => h(
      'span',
      { style: { color: row.is_active ? '#18a058' : '#d03050' } },
      row.is_active ? '激活' : '禁用'
    )
  },
  {
    title: '创建时间',
    key: 'created_at',
    render: (row) => h('span', new Date(row.created_at).toLocaleString())
  },
  {
    title: '操作',
    key: 'actions',
    render: (row) => h(
      'div',
      { style: { display: 'flex', gap: '8px' } },
      [
        h(
          'n-button',
          {
            size: 'small',
            circle: true,
            onClick: () => viewUser(row.id)
          },
          { default: () => h(EyeOutline) }
        ),
        h(
          'n-button',
          {
            size: 'small',
            type: 'primary',
            circle: true,
            onClick: () => editUser(row.id)
          },
          { default: () => h(CreateOutline) }
        ),
        h(
          'n-button',
          {
            size: 'small',
            type: 'error',
            circle: true,
            onClick: () => deleteUser(row)
          },
          { default: () => h(TrashOutline) }
        )
      ]
    )
  }
]

const refreshUsers = async () => {
  const result = await userStore.fetchUsers()
  if (result.success) {
    message.success('用户列表已刷新')
  } else {
    message.error(result.error)
  }
}

const handleSearch = () => {
  pagination.value.page = 1
}

const handlePageChange = (page) => {
  pagination.value.page = page
}

const viewUser = (id) => {
  router.push(`/dashboard/users/${id}`)
}

const editUser = (id) => {
  router.push(`/dashboard/users/${id}/edit`)
}

const deleteUser = (user) => {
  dialog.warning({
    title: '确认删除',
    content: `确定要删除用户 "${user.username}" 吗？此操作不可恢复。`,
    positiveText: '删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      message.info('删除功能待实现')
    }
  })
}

onMounted(() => {
  refreshUsers()
})
</script>

<style scoped>
.user-list {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
<template>
  <div class="role-list">
    <n-card title="角色管理">
      <template #header-extra>
        <n-space>
          <n-button type="primary" @click="$router.push('/dashboard/roles/create')">
            创建角色
          </n-button>
          <n-button @click="refreshRoles">
            刷新
          </n-button>
        </n-space>
      </template>
      
      <n-space vertical size="large">
        <n-space>
          <n-input
            v-model:value="searchText"
            placeholder="搜索角色名称"
            clearable
            style="width: 300px"
            @input="handleSearch"
          />
        </n-space>
        
        <n-data-table
          :columns="columns"
          :data="filteredRoles"
          :loading="roleStore.loading"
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
import { useRoleStore } from '@/stores/role'
import {
  EyeOutline,
  CreateOutline,
  TrashOutline,
  KeyOutline
} from '@vicons/ionicons5'

const router = useRouter()
const message = useMessage()
const dialog = useDialog()
const roleStore = useRoleStore()

const searchText = ref('')
const pagination = ref({
  page: 1,
  pageSize: 10,
  itemCount: 0,
  showSizePicker: true,
  pageSizes: [10, 20, 50]
})

const filteredRoles = computed(() => {
  if (!searchText.value) return roleStore.roles
  
  return roleStore.roles.filter(role => 
    role.name.toLowerCase().includes(searchText.value.toLowerCase())
  )
})

const columns = [
  {
    title: 'ID',
    key: 'id',
    width: 80
  },
  {
    title: '角色名称',
    key: 'name',
    render: (row) => h(
      'n-tag',
      { type: getRoleTagType(row.name) },
      row.name
    )
  },
  {
    title: '描述',
    key: 'description',
    render: (row) => h('span', row.description || '-')
  },
  {
    title: '权限',
    key: 'permissions',
    render: (row) => {
      const permissions = getPermissions(row.permissions)
      if (permissions.length === 0) {
        return h('span', { style: { color: '#999' } }, '无权限')
      }
      
      return h(
        'n-space',
        { wrap: true },
        permissions.slice(0, 3).map(permission =>
          h(
            'n-tag',
            { size: 'small', type: 'info' },
            permission
          )
        ).concat(
          permissions.length > 3 
            ? [h('n-tag', { size: 'small' }, `+${permissions.length - 3}`)]
            : []
        )
      )
    }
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
            onClick: () => viewRole(row.id)
          },
          { default: () => h(EyeOutline) }
        ),
        h(
          'n-button',
          {
            size: 'small',
            type: 'primary',
            circle: true,
            onClick: () => editRole(row.id)
          },
          { default: () => h(CreateOutline) }
        ),
        h(
          'n-button',
          {
            size: 'small',
            type: 'error',
            circle: true,
            onClick: () => deleteRole(row)
          },
          { default: () => h(TrashOutline) }
        )
      ]
    )
  }
]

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

const refreshRoles = async () => {
  const result = await roleStore.fetchRoles()
  if (result.success) {
    message.success('角色列表已刷新')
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

const viewRole = (id) => {
  router.push(`/dashboard/roles/${id}`)
}

const editRole = (id) => {
  router.push(`/dashboard/roles/${id}/edit`)
}

const deleteRole = (role) => {
  dialog.warning({
    title: '确认删除',
    content: `确定要删除角色 "${role.name}" 吗？此操作不可恢复。`,
    positiveText: '删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      message.info('删除功能待实现')
    }
  })
}

onMounted(() => {
  refreshRoles()
})
</script>

<style scoped>
.role-list {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
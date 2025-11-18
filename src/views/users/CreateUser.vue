<template>
  <div class="create-user">
    <n-card title="创建用户">
      <template #header-extra>
        <n-button @click="$router.go(-1)">
          返回
        </n-button>
      </template>
      
      <n-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        size="large"
        label-placement="left"
        label-width="auto"
        @submit.prevent="handleCreateUser"
      >
        <n-grid x-gap="24" cols="1 s:1 m:2">
          <n-grid-item>
            <n-form-item path="username" label="用户名">
              <n-input
                v-model:value="formData.username"
                placeholder="请输入用户名"
              />
            </n-form-item>
          </n-grid-item>
          
          <n-grid-item>
            <n-form-item path="email" label="邮箱">
              <n-input
                v-model:value="formData.email"
                placeholder="请输入邮箱"
              />
            </n-form-item>
          </n-grid-item>
          
          <n-grid-item>
            <n-form-item path="full_name" label="姓名">
              <n-input
                v-model:value="formData.full_name"
                placeholder="请输入姓名"
              />
            </n-form-item>
          </n-grid-item>
          
          <n-grid-item>
            <n-form-item path="role_id" label="角色">
              <n-select
                v-model:value="formData.role_id"
                placeholder="请选择角色"
                :options="roleOptions"
                :loading="roleStore.loading"
              />
            </n-form-item>
          </n-grid-item>
          
          <n-grid-item>
            <n-form-item path="password" label="密码">
              <n-input
                v-model:value="formData.password"
                type="password"
                show-password-on="click"
                placeholder="请输入密码"
              />
            </n-form-item>
          </n-grid-item>
          
          <n-grid-item>
            <n-form-item path="confirmPassword" label="确认密码">
              <n-input
                v-model:value="formData.confirmPassword"
                type="password"
                show-password-on="click"
                placeholder="请再次输入密码"
              />
            </n-form-item>
          </n-grid-item>
          
          <n-grid-item>
            <n-form-item path="is_active" label="状态">
              <n-switch
                v-model:value="formData.is_active"
                :checked-value="true"
                :unchecked-value="false"
              >
                <template #checked>激活</template>
                <template #unchecked>禁用</template>
              </n-switch>
            </n-form-item>
          </n-grid-item>
        </n-grid>
        
        <n-divider />
        
        <n-form-item>
          <n-space>
            <n-button
              type="primary"
              size="large"
              :loading="userStore.loading"
              @click="handleCreateUser"
            >
              创建用户
            </n-button>
            <n-button @click="$router.go(-1)">
              取消
            </n-button>
          </n-space>
        </n-form-item>
      </n-form>
    </n-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useMessage } from 'naive-ui'
import { useUserStore } from '@/stores/user'
import { useRoleStore } from '@/stores/role'

const router = useRouter()
const message = useMessage()
const userStore = useUserStore()
const roleStore = useRoleStore()

const formRef = ref(null)
const formData = reactive({
  username: '',
  email: '',
  full_name: '',
  password: '',
  confirmPassword: '',
  role_id: null,
  is_active: true
})

const roleOptions = computed(() => {
  return roleStore.roles.map(role => ({
    label: role.name,
    value: role.id
  }))
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, message: '用户名长度至少3位', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入有效的邮箱地址', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    {
      validator: (rule, value) => value === formData.password,
      message: '两次输入的密码不一致',
      trigger: 'blur'
    }
  ],
  role_id: [
    { required: true, message: '请选择角色', trigger: 'change' }
  ]
}

const handleCreateUser = async () => {
  try {
    await formRef.value?.validate()
    
    const { confirmPassword, ...createData } = formData
    const result = await userStore.createUser(createData)
    
    if (result.success) {
      message.success('用户创建成功')
      router.push('/dashboard/users')
    } else {
      message.error(result.error)
    }
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

onMounted(() => {
  roleStore.fetchRoles()
})
</script>

<style scoped>
.create-user {
  max-width: 800px;
  margin: 0 auto;
}
</style>
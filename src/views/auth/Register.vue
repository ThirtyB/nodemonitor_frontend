<template>
  <div class="register-container">
    <n-card class="register-card" title="用户注册">
      <n-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        size="large"
        @submit.prevent="handleRegister"
      >
        <n-form-item path="username" label="用户名">
          <n-input
            v-model:value="formData.username"
            placeholder="请输入用户名"
          />
        </n-form-item>
        
        <n-form-item path="email" label="邮箱">
          <n-input
            v-model:value="formData.email"
            placeholder="请输入邮箱"
          />
        </n-form-item>
        
        <n-form-item path="full_name" label="姓名">
          <n-input
            v-model:value="formData.full_name"
            placeholder="请输入姓名"
          />
        </n-form-item>
        
        <n-form-item path="password" label="密码">
          <n-input
            v-model:value="formData.password"
            type="password"
            show-password-on="click"
            placeholder="请输入密码"
          />
        </n-form-item>
        
        <n-form-item path="confirmPassword" label="确认密码">
          <n-input
            v-model:value="formData.confirmPassword"
            type="password"
            show-password-on="click"
            placeholder="请再次输入密码"
          />
        </n-form-item>
        
        <n-form-item path="role_id" label="角色">
          <n-select
            v-model:value="formData.role_id"
            placeholder="请选择角色"
            :options="roleOptions"
            :loading="roleStore.loading"
          />
        </n-form-item>
        
        <n-form-item>
          <n-space vertical style="width: 100%">
            <n-button
              type="primary"
              size="large"
              :loading="authStore.loading"
              @click="handleRegister"
              block
            >
              注册
            </n-button>
            
            <n-button text @click="$router.push('/login')">
              已有账号？立即登录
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
import { useAuthStore } from '@/stores/auth'
import { useRoleStore } from '@/stores/role'

const router = useRouter()
const message = useMessage()
const authStore = useAuthStore()
const roleStore = useRoleStore()

const formRef = ref(null)
const formData = reactive({
  username: '',
  email: '',
  full_name: '',
  password: '',
  confirmPassword: '',
  role_id: null
})

const roleOptions = computed(() => {
  return roleStore.roles.map(role => ({
    label: role.name,
    value: role.id
  }))
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' }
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

const handleRegister = async () => {
  try {
    await formRef.value?.validate()
    
    const { confirmPassword, ...registerData } = formData
    const result = await authStore.register(registerData)
    
    if (result.success) {
      message.success('注册成功，请登录')
      router.push('/login')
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
.register-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.register-card {
  width: 100%;
  max-width: 450px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
}
</style>
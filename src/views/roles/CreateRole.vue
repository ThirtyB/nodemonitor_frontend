<template>
  <div class="create-role">
    <n-card title="创建角色">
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
        @submit.prevent="handleCreateRole"
      >
        <n-form-item path="name" label="角色名称">
          <n-input
            v-model:value="formData.name"
            placeholder="请输入角色名称"
          />
        </n-form-item>
        
        <n-form-item path="description" label="角色描述">
          <n-input
            v-model:value="formData.description"
            type="textarea"
            placeholder="请输入角色描述"
            :rows="3"
          />
        </n-form-item>
        
        <n-form-item path="permissions" label="权限配置">
          <n-space vertical style="width: 100%">
            <n-text depth="3">选择该角色拥有的权限</n-text>
            
            <n-collapse>
              <n-collapse-item title="用户管理权限" name="user">
                <n-space vertical>
                  <n-checkbox
                    v-model:checked="selectedPermissions"
                    :value="'user:read'"
                    label="查看用户"
                  />
                  <n-checkbox
                    v-model:checked="selectedPermissions"
                    :value="'user:create'"
                    label="创建用户"
                  />
                  <n-checkbox
                    v-model:checked="selectedPermissions"
                    :value="'user:update'"
                    label="更新用户"
                  />
                  <n-checkbox
                    v-model:checked="selectedPermissions"
                    :value="'user:delete'"
                    label="删除用户"
                  />
                </n-space>
              </n-collapse-item>
              
              <n-collapse-item title="角色管理权限" name="role">
                <n-space vertical>
                  <n-checkbox
                    v-model:checked="selectedPermissions"
                    :value="'role:read'"
                    label="查看角色"
                  />
                  <n-checkbox
                    v-model:checked="selectedPermissions"
                    :value="'role:create'"
                    label="创建角色"
                  />
                  <n-checkbox
                    v-model:checked="selectedPermissions"
                    :value="'role:update'"
                    label="更新角色"
                  />
                  <n-checkbox
                    v-model:checked="selectedPermissions"
                    :value="'role:delete'"
                    label="删除角色"
                  />
                </n-space>
              </n-collapse-item>
              
              <n-collapse-item title="系统监控权限" name="monitor">
                <n-space vertical>
                  <n-checkbox
                    v-model:checked="selectedPermissions"
                    :value="'monitor:read'"
                    label="查看监控数据"
                  />
                  <n-checkbox
                    v-model:checked="selectedPermissions"
                    :value="'alert:read'"
                    label="查看告警信息"
                  />
                  <n-checkbox
                    v-model:checked="selectedPermissions"
                    :value="'alert:manage'"
                    label="管理告警规则"
                  />
                </n-space>
              </n-collapse-item>
            </n-collapse>
          </n-space>
        </n-form-item>
        
        <n-divider />
        
        <n-form-item>
          <n-space>
            <n-button
              type="primary"
              size="large"
              :loading="roleStore.loading"
              @click="handleCreateRole"
            >
              创建角色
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
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useMessage } from 'naive-ui'
import { useRoleStore } from '@/stores/role'

const router = useRouter()
const message = useMessage()
const roleStore = useRoleStore()

const formRef = ref(null)
const selectedPermissions = ref([])

const formData = reactive({
  name: '',
  description: '',
  permissions: computed(() => selectedPermissions.value.join(','))
})

const rules = {
  name: [
    { required: true, message: '请输入角色名称', trigger: 'blur' },
    { min: 2, message: '角色名称长度至少2位', trigger: 'blur' }
  ]
}

const handleCreateRole = async () => {
  try {
    await formRef.value?.validate()
    
    const createData = {
      name: formData.name,
      description: formData.description,
      permissions: formData.permissions || null
    }
    
    const result = await roleStore.createRole(createData)
    
    if (result.success) {
      message.success('角色创建成功')
      router.push('/dashboard/roles')
    } else {
      message.error(result.error)
    }
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}
</script>

<style scoped>
.create-role {
  max-width: 600px;
  margin: 0 auto;
}
</style>
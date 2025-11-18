<template>
  <div class="create-alert-rule">
    <n-card title="创建告警规则">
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
        @submit.prevent="handleCreateRule"
      >
        <n-form-item path="name" label="规则名称">
          <n-input
            v-model:value="formData.name"
            placeholder="请输入规则名称"
          />
        </n-form-item>
        
        <n-form-item path="description" label="规则描述">
          <n-input
            v-model:value="formData.description"
            type="textarea"
            placeholder="请输入规则描述"
            :rows="3"
          />
        </n-form-item>
        
        <n-form-item path="metric_type" label="监控指标">
          <n-select
            v-model:value="formData.metric_type"
            placeholder="请选择监控指标"
            :options="metricTypeOptions"
          />
        </n-form-item>
        
        <n-form-item path="comparison_operator" label="比较操作">
          <n-select
            v-model:value="formData.comparison_operator"
            placeholder="请选择比较操作"
            :options="operatorOptions"
          />
        </n-form-item>
        
        <n-form-item path="threshold_value" label="阈值">
          <n-input-number
            v-model:value="formData.threshold_value"
            placeholder="请输入阈值"
            :precision="2"
            :min="0"
            :step="0.1"
            style="width: 100%"
            clearable
          />
        </n-form-item>
        
        <n-form-item path="severity" label="严重程度">
          <n-select
            v-model:value="formData.severity"
            placeholder="请选择严重程度"
            :options="severityOptions"
          />
        </n-form-item>
        
        <n-form-item path="node_filter" label="节点过滤">
          <n-input
            v-model:value="formData.node_filter"
            placeholder="可选，留空表示所有节点，支持IP或正则表达式"
          />
        </n-form-item>
        
        <n-form-item path="is_active" label="启用状态">
          <n-switch
            v-model:value="formData.is_active"
            :checked-value="true"
            :unchecked-value="false"
          >
            <template #checked>启用</template>
            <template #unchecked>禁用</template>
          </n-switch>
        </n-form-item>
        
        <n-divider />
        
        <n-form-item>
          <n-space>
            <n-button
              type="primary"
              size="large"
              :loading="alertsStore.loading"
              @click="handleCreateRule"
            >
              创建规则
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
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useMessage } from 'naive-ui'
import { useAlertsStore } from '@/stores/alerts'

const router = useRouter()
const message = useMessage()
const alertsStore = useAlertsStore()

const formRef = ref(null)
const formData = reactive({
  name: '',
  description: '',
  metric_type: '',
  comparison_operator: '',
  threshold_value: 0,
  severity: '',
  node_filter: '',
  is_active: true
})

const metricTypeOptions = [
  { label: 'CPU用户使用率', value: 'cpu_usr' },
  { label: 'CPU系统使用率', value: 'cpu_sys' },
  { label: 'CPU IO等待', value: 'cpu_iow' },
  { label: '内存使用率', value: 'memory_usage' },
  { label: '磁盘使用率', value: 'disk_usage' },
  { label: '磁盘IOPS', value: 'disk_iops' },
  { label: '网络接收速率', value: 'network_rx' },
  { label: '网络发送速率', value: 'network_tx' },
  { label: 'Swap使用率', value: 'swap_usage' }
]

const operatorOptions = [
  { label: '大于', value: 'gt' },
  { label: '大于等于', value: 'gte' },
  { label: '小于', value: 'lt' },
  { label: '小于等于', value: 'lte' },
  { label: '等于', value: 'eq' },
  { label: '不等于', value: 'ne' }
]

const severityOptions = [
  { label: '低', value: 'low' },
  { label: '中', value: 'medium' },
  { label: '高', value: 'high' },
  { label: '严重', value: 'critical' }
]

const rules = {
  name: [
    { required: true, message: '请输入规则名称', trigger: 'blur' },
    { min: 2, message: '规则名称长度至少2位', trigger: 'blur' }
  ],
  metric_type: [
    { required: true, message: '请选择监控指标', trigger: 'change' }
  ],
  comparison_operator: [
    { required: true, message: '请选择比较操作', trigger: 'change' }
  ],
  threshold_value: [
    { 
      required: true, 
      validator: (rule, value) => {
        if (value === null || value === undefined || value === '') {
          return new Error('请输入阈值')
        }
        if (isNaN(Number(value)) || Number(value) < 0) {
          return new Error('阈值必须大于等于0')
        }
        return true
      }, 
      trigger: ['blur', 'change'] 
    }
  ],
  severity: [
    { required: true, message: '请选择严重程度', trigger: 'change' }
  ]
}

const handleCreateRule = async () => {
  try {
    await formRef.value?.validate()
    
    // 确保数据格式正确
    const submitData = {
      ...formData,
      threshold_value: Number(formData.threshold_value)
    }
    
    const result = await alertsStore.createRule(submitData)
    
    if (result.success) {
      message.success('告警规则创建成功')
      router.push('/dashboard/alerts/rules')
    } else {
      message.error(result.error)
    }
  } catch (error) {
    console.error('表单验证失败:', error)
    // 如果是验证错误，显示更友好的提示
    if (Array.isArray(error)) {
      error.forEach((err) => {
        if (err.field && err.message) {
          message.error(`${err.field}: ${err.message}`)
        }
      })
    } else {
      message.error('表单验证失败，请检查输入')
    }
  }
}
</script>

<style scoped>
.create-alert-rule {
  max-width: 600px;
  margin: 0 auto;
}
</style>
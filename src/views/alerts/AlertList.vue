<template>
  <div class="alert-list">
    <n-card title="告警列表">
      <template #header-extra>
        <n-space>
          <n-button @click="$router.push('/dashboard/alerts/rules')">
            告警规则
          </n-button>
          <n-button @click="refreshAlerts">
            刷新
          </n-button>
        </n-space>
      </template>
      
      <n-space vertical size="large">
        <!-- 筛选条件 -->
        <n-space>
          <n-select
            v-model:value="filters.is_resolved"
            placeholder="解决状态"
            clearable
            :options="[
              { label: '已解决', value: true },
              { label: '未解决', value: false }
            ]"
            style="width: 150px"
            @update:value="handleFilterChange"
          />
          
          <n-select
            v-model:value="filters.severity"
            placeholder="严重程度"
            clearable
            :options="[
              { label: '低', value: 'low' },
              { label: '中', value: 'medium' },
              { label: '高', value: 'high' },
              { label: '严重', value: 'critical' }
            ]"
            style="width: 150px"
            @update:value="handleFilterChange"
          />
          
          <n-input
            v-model:value="filters.node_ip"
            placeholder="节点IP"
            clearable
            style="width: 200px"
            @update:value="handleFilterChange"
          />
        </n-space>
        
        <n-data-table
          :columns="columns"
          :data="alertsStore.alerts"
          :loading="alertsStore.loading"
          :pagination="pagination"
          @update:page="handlePageChange"
        />
      </n-space>
    </n-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, h } from 'vue'
import { useRouter } from 'vue-router'
import { useMessage, useDialog } from 'naive-ui'
import { useAlertsStore } from '@/stores/alerts'
import {
  CheckmarkCircle,
  CloseCircle,
  EyeOutline,
  WarningOutline,
  AlertCircle
} from '@vicons/ionicons5'

const router = useRouter()
const message = useMessage()
const dialog = useDialog()
const alertsStore = useAlertsStore()

const filters = reactive({
  is_resolved: null,
  severity: '',
  node_ip: ''
})

const pagination = ref({
  page: 1,
  pageSize: 20,
  itemCount: 0,
  showSizePicker: true,
  pageSizes: [10, 20, 50]
})

const columns = [
  {
    title: '严重程度',
    key: 'severity',
    render: (row) => {
      const typeMap = {
        'low': 'info',
        'medium': 'warning', 
        'high': 'error',
        'critical': 'error'
      }
      const iconMap = {
        'low': CheckmarkCircle,
        'medium': WarningOutline,
        'high': AlertCircle,
        'critical': AlertCircle
      }
      
      return h(
        'n-tag',
        { type: typeMap[row.severity] || 'default' },
        {
          icon: () => h(iconMap[row.severity] || WarningOutline)
        },
        { default: () => getSeverityLabel(row.severity) }
      )
    }
  },
  {
    title: '节点IP',
    key: 'node_ip',
    render: (row) => h(
      'n-button',
      {
        text: true,
        type: 'primary',
        onClick: () => goToNode(row.node_ip)
      },
      row.node_ip
    )
  },
  {
    title: '告警信息',
    key: 'message',
    ellipsis: {
      tooltip: true
    }
  },
  {
    title: '指标值',
    key: 'metric_value',
    render: (row) => h(
      'n-tag',
      { type: 'info' },
      row.metric_value?.toFixed(2) || '-'
    )
  },
  {
    title: '阈值',
    key: 'threshold_value',
    render: (row) => h(
      'n-tag',
      { type: 'warning' },
      row.threshold_value?.toFixed(2) || '-'
    )
  },
  {
    title: '状态',
    key: 'is_resolved',
    render: (row) => h(
      'n-tag',
      { type: row.is_resolved ? 'success' : 'error' },
      row.is_resolved ? '已解决' : '未解决'
    )
  },
  {
    title: '创建时间',
    key: 'created_at',
    render: (row) => new Date(row.created_at).toLocaleString()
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
            onClick: () => viewAlert(row.id)
          },
          { default: () => h(EyeOutline) }
        ),
        !row.is_resolved ? h(
          'n-button',
          {
            size: 'small',
            type: 'success',
            circle: true,
            onClick: () => resolveAlert(row)
          },
          { default: () => h(CheckmarkCircle) }
        ) : null
      ].filter(Boolean)
    )
  }
]

const getSeverityLabel = (severity) => {
  const labelMap = {
    'low': '低',
    'medium': '中',
    'high': '高', 
    'critical': '严重'
  }
  return labelMap[severity] || severity
}

const handleFilterChange = () => {
  pagination.value.page = 1
  refreshAlerts()
}

const handlePageChange = (page) => {
  pagination.value.page = page
  refreshAlerts()
}

const refreshAlerts = async () => {
  const params = {
    offset: (pagination.value.page - 1) * pagination.value.pageSize,
    limit: pagination.value.pageSize,
    ...Object.fromEntries(
      Object.entries(filters).filter(([_, value]) => value !== null && value !== '')
    )
  }
  
  const result = await alertsStore.fetchAlerts(params)
  if (result.success) {
    message.success('告警列表已刷新')
  } else {
    message.error(result.error)
  }
}

const viewAlert = (id) => {
  // 可以打开详情弹窗或跳转到详情页
  message.info(`查看告警 #${id} 详情`)
}

const resolveAlert = (alert) => {
  dialog.warning({
    title: '确认解决',
    content: `确定要解决告警 "${alert.message}" 吗？`,
    positiveText: '解决',
    negativeText: '取消',
    onPositiveClick: async () => {
      const result = await alertsStore.resolveAlert(alert.id)
      if (result.success) {
        message.success('告警已解决')
        refreshAlerts()
      } else {
        message.error(result.error)
      }
    }
  })
}

const goToNode = (ip) => {
  router.push(`/dashboard/monitor/node/${ip}`)
}

onMounted(() => {
  refreshAlerts()
})
</script>

<style scoped>
.alert-list {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
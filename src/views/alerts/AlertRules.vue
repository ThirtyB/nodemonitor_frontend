<template>
  <div class="alert-rules">
    <n-card title="告警规则">
      <template #header-extra>
        <n-space>
          <n-button type="primary" @click="$router.push('/dashboard/alerts/rules/create')">
            创建规则
          </n-button>
          <n-button @click="refreshRules">
            刷新
          </n-button>
        </n-space>
      </template>
      
      <n-data-table
        :columns="columns"
        :data="alertsStore.rules"
        :loading="alertsStore.loading"
        :pagination="pagination"
        @update:page="handlePageChange"
      />
    </n-card>
  </div>
</template>

<script setup>
import { ref, onMounted, h } from 'vue'
import { useRouter } from 'vue-router'
import { useMessage, useDialog, NIcon } from 'naive-ui'
import { useAlertsStore } from '@/stores/alerts'
import {
  CreateOutline,
  TrashOutline,
  EyeOutline,
  CheckmarkCircle,
  CloseCircle
} from '@vicons/ionicons5'

const router = useRouter()
const message = useMessage()
const dialog = useDialog()
const alertsStore = useAlertsStore()

const pagination = ref({
  page: 1,
  pageSize: 20,
  itemCount: 0,
  showSizePicker: true,
  pageSizes: [10, 20, 50]
})

const columns = [
  {
    title: '规则名称',
    key: 'name',
    render: (row) => h(
      'n-button',
      {
        text: true,
        type: 'primary',
        onClick: () => viewRule(row.id)
      },
      row.name
    )
  },
  {
    title: '描述',
    key: 'description',
    ellipsis: {
      tooltip: true
    }
  },
  {
    title: '指标类型',
    key: 'metric_type',
    render: (row) => h(
      'n-tag',
      { type: 'info' },
      getMetricTypeLabel(row.metric_type)
    )
  },
  {
    title: '比较操作',
    key: 'comparison_operator',
    render: (row) => h(
      'n-tag',
      { type: 'warning' },
      getOperatorLabel(row.comparison_operator)
    )
  },
  {
    title: '阈值',
    key: 'threshold_value',
    render: (row) => h(
      'n-tag',
      { type: 'error' },
      row.threshold_value?.toFixed(2) || '-'
    )
  },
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
      
      return h(
        'n-tag',
        { type: typeMap[row.severity] || 'default' },
        getSeverityLabel(row.severity)
      )
    }
  },
  {
    title: '节点过滤',
    key: 'node_filter',
    render: (row) => row.node_filter || h('span', { style: { color: '#999' } }, '全部节点')
  },
  {
    title: '状态',
    key: 'is_active',
    render: (row) => h(
      'n-tag',
      { type: row.is_active ? 'success' : 'default' },
      row.is_active ? '启用' : '禁用'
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
    render: (row) => {
      console.log('Rendering actions for rule:', row)
      return h(
        'div',
        { style: { display: 'flex', gap: '8px' } },
        [
          h(
            'n-button',
            {
              size: 'small',
              type: 'primary',
              onClick: () => {
                console.log('View rule clicked:', row.id)
                viewRule(row.id)
              }
            },
            '查看'
          ),
          h(
            'n-button',
            {
              size: 'small',
              type: 'warning',
              onClick: () => {
                console.log('Edit rule clicked:', row.id)
                editRule(row.id)
              }
            },
            '编辑'
          ),
          h(
            'n-button',
            {
              size: 'small',
              type: 'error',
              onClick: () => {
                console.log('Delete rule clicked:', row.id)
                deleteRule(row)
              }
            },
            '删除'
          )
        ]
      )
    }
  }
]

const getMetricTypeLabel = (type) => {
  const labelMap = {
    'cpu_usr': 'CPU用户使用率',
    'cpu_sys': 'CPU系统使用率',
    'cpu_iow': 'CPU IO等待',
    'memory_usage': '内存使用率',
    'disk_usage': '磁盘使用率',
    'disk_iops': '磁盘IOPS',
    'network_rx': '网络接收速率',
    'network_tx': '网络发送速率',
    'swap_usage': 'Swap使用率'
  }
  return labelMap[type] || type
}

const getOperatorLabel = (operator) => {
  const labelMap = {
    'gt': '大于',
    'gte': '大于等于',
    'lt': '小于',
    'lte': '小于等于',
    'eq': '等于',
    'ne': '不等于'
  }
  return labelMap[operator] || operator
}

const getSeverityLabel = (severity) => {
  const labelMap = {
    'low': '低',
    'medium': '中',
    'high': '高',
    'critical': '严重'
  }
  return labelMap[severity] || severity
}

const handlePageChange = (page) => {
  pagination.value.page = page
  refreshRules()
}

const refreshRules = async () => {
  const params = {
    skip: (pagination.value.page - 1) * pagination.value.pageSize,
    limit: pagination.value.pageSize
  }
  
  const result = await alertsStore.fetchRules(params)
  if (result.success) {
    message.success('告警规则已刷新')
  } else {
    message.error(result.error)
  }
}

const viewRule = (id) => {
  message.info(`查看告警规则 #${id} 详情`)
}

const editRule = (id) => {
  router.push(`/dashboard/alerts/rules/${id}/edit`)
}

const deleteRule = (rule) => {
  dialog.warning({
    title: '确认删除',
    content: `确定要删除告警规则 "${rule.name}" 吗？此操作不可恢复。`,
    positiveText: '删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      const result = await alertsStore.deleteRule(rule.id)
      if (result.success) {
        message.success('告警规则已删除')
        refreshRules()
      } else {
        message.error(result.error)
      }
    }
  })
}

onMounted(() => {
  refreshRules()
})
</script>

<style scoped>
.alert-rules {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
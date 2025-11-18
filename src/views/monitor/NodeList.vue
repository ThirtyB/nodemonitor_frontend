<template>
  <div class="node-list">
    <n-card title="节点列表">
      <template #header-extra>
        <n-space>
          <n-button @click="refreshNodes">
            刷新
          </n-button>
        </n-space>
      </template>
      
      <n-space vertical size="large">
        <n-space>
          <n-input
            v-model:value="searchText"
            placeholder="搜索节点IP"
            clearable
            style="width: 300px"
            @input="handleSearch"
          />
        </n-space>
        
        <n-data-table
          :columns="columns"
          :data="filteredNodes"
          :loading="metricsStore.loading"
          :pagination="pagination"
          @update:page="handlePageChange"
        />
        
        <!-- 测试按钮 -->
        <n-card title="测试按钮" style="margin-top: 20px">
          <n-space>
            <n-button size="small" type="primary">文字按钮</n-button>
            <n-button size="small" circle>
              <template #icon>
                <n-icon><EyeOutline /></n-icon>
              </template>
            </n-button>
            <n-button size="small">
              <template #icon>
                <n-icon><EyeOutline /></n-icon>
              </template>
              图标按钮
            </n-button>
          </n-space>
        </n-card>
      </n-space>
    </n-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, h } from 'vue'
import { useRouter } from 'vue-router'
import { useMessage, NIcon } from 'naive-ui'
import { useMetricsStore } from '@/stores/metrics'
import {
  EyeOutline,
  ServerOutline,
  TimeOutline
} from '@vicons/ionicons5'

const router = useRouter()
const message = useMessage()
const metricsStore = useMetricsStore()

const searchText = ref('')
const nodeStats = ref({})
const pagination = ref({
  page: 1,
  pageSize: 20,
  itemCount: 0,
  showSizePicker: true,
  pageSizes: [10, 20, 50]
})

const filteredNodes = computed(() => {
  const nodes = metricsStore.nodes || []
  if (!searchText.value) return nodes
  
  return nodes.filter(ip => 
    ip.toLowerCase().includes(searchText.value.toLowerCase())
  )
})

const columns = [
  {
    title: '节点IP',
    key: 'ip',
    render: (row) => h(
      'n-button',
      {
        text: true,
        type: 'primary',
        onClick: () => goToNode(row)
      },
      row
    )
  },
  {
    title: '状态',
    key: 'status',
    render: (row) => {
      const stats = nodeStats.value[row]
      if (!stats) {
        return h('n-tag', { type: 'warning' }, '未知')
      }
      
      const lastUpdate = new Date(stats.last_update)
      const now = new Date()
      const diffMinutes = (now - lastUpdate) / (1000 * 60)
      
      if (diffMinutes > 5) {
        return h('n-tag', { type: 'error' }, '离线')
      } else {
        return h('n-tag', { type: 'success' }, '在线')
      }
    }
  },
  {
    title: 'CPU使用率',
    key: 'cpu',
    render: (row) => {
      const stats = nodeStats.value[row]
      if (!stats?.latest_cpu_usage) return '-'
      
      const usage = stats.latest_cpu_usage // 数据已经是百分比格式
      const type = usage > 80 ? 'error' : usage > 50 ? 'warning' : 'success'
      
      return h('n-tag', { type }, `${Number(usage).toFixed(1)}%`)
    }
  },
  {
    title: '内存使用率',
    key: 'memory',
    render: (row) => {
      const stats = nodeStats.value[row]
      if (!stats?.latest_memory_usage) return '-'
      
      const usage = stats.latest_memory_usage // 数据已经是百分比格式
      const type = usage > 85 ? 'error' : usage > 70 ? 'warning' : 'success'
      
      return h('n-tag', { type }, `${Number(usage).toFixed(1)}%`)
    }
  },
  {
    title: '磁盘使用率',
    key: 'disk',
    render: (row) => {
      const stats = nodeStats.value[row]
      if (!stats?.latest_disk_usage) return '-'
      
      const usage = stats.latest_disk_usage // 数据已经是百分比格式
      const type = usage > 85 ? 'error' : usage > 70 ? 'warning' : 'success'
      
      return h('n-tag', { type }, `${Number(usage).toFixed(1)}%`)
    }
  },
  {
    title: '最后更新',
    key: 'last_update',
    render: (row) => {
      const stats = nodeStats.value[row]
      if (!stats?.last_update) return '-'
      
      return new Date(stats.last_update).toLocaleString()
    }
  },
  {
    title: '操作',
    key: 'actions',
    render: (row) => {
      console.log('Rendering actions for row:', row)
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
                console.log('View button clicked for:', row)
                goToNode(row)
              }
            },
            '查看详情'
          )
        ]
      )
    }
  }
]

const refreshNodes = async () => {
  const result = await metricsStore.fetchNodes()
  if (result.success) {
    message.success('节点列表已刷新')
    // 获取每个节点的统计信息
    await fetchNodeStats()
  } else {
    message.error(result.error)
  }
}

const fetchNodeStats = async () => {
  const nodes = metricsStore.nodes || []
  const statsPromises = nodes.map(async (ip) => {
    const result = await metricsStore.fetchNodeStats(ip)
    if (result.success) {
      nodeStats.value[ip] = result.data
    }
  })
  
  await Promise.all(statsPromises)
}

const handleSearch = () => {
  pagination.value.page = 1
}

const handlePageChange = (page) => {
  pagination.value.page = page
}

const goToNode = (ip) => {
  router.push(`/dashboard/monitor/node/${ip}`)
}

onMounted(() => {
  refreshNodes()
})
</script>

<style scoped>
.node-list {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
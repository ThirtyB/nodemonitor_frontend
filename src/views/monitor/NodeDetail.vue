<template>
  <div class="node-detail">
    <n-card v-if="loading" title="节点详情">
      <n-skeleton height="200px" :sharp="false" />
    </n-card>
    
    <n-card v-else-if="error" title="错误">
      <n-result status="error" :title="error">
        <template #footer>
          <n-button @click="$router.go(-1)">返回</n-button>
        </template>
      </n-result>
    </n-card>
    
    <div v-else-if="nodeData">
      <!-- 节点基本信息 -->
      <n-card title="节点信息">
        <template #header-extra>
          <n-space>
            <n-button @click="refreshData">
              刷新
            </n-button>
            <n-button @click="$router.go(-1)">
              返回
            </n-button>
          </n-space>
        </template>
        
        <n-descriptions :column="3" bordered>
          <n-descriptions-item label="节点IP">
            {{ nodeData.ip }}
          </n-descriptions-item>
          <n-descriptions-item label="最后更新">
            {{ formatDate(nodeData.inserted_at) }}
          </n-descriptions-item>
          <n-descriptions-item label="版本">
            {{ nodeData.version || '-' }}
          </n-descriptions-item>
        </n-descriptions>
      </n-card>

      <!-- 实时监控数据 -->
      <n-grid x-gap="12" y-gap="12" cols="1 s:2 m:4" style="margin-top: 16px">
        <n-grid-item>
          <n-statistic label="CPU用户使用率" :value="formatPercent(nodeData.cpu_usr)">
            <template #prefix>
              <n-icon color="#2080f0">
                <BarChartOutline />
              </n-icon>
            </template>
          </n-statistic>
        </n-grid-item>
        
        <n-grid-item>
          <n-statistic label="CPU系统使用率" :value="formatPercent(nodeData.cpu_sys)">
            <template #prefix>
              <n-icon color="#2080f0">
                <BarChartOutline />
              </n-icon>
            </template>
          </n-statistic>
        </n-grid-item>
        
        <n-grid-item>
          <n-statistic label="CPU IO等待" :value="formatPercent(nodeData.cpu_iow)">
            <template #prefix>
              <n-icon color="#f0a020">
                <BarChartOutline />
              </n-icon>
            </template>
          </n-statistic>
        </n-grid-item>
        
        <n-grid-item>
          <n-statistic label="内存使用率" :value="calculateMemoryUsage()">
            <template #prefix>
              <n-icon :color="getMemoryColor()">
                <BarChartOutline />
              </n-icon>
            </template>
          </n-statistic>
        </n-grid-item>
      </n-grid>

      <!-- 详细资源信息 -->
      <n-grid x-gap="12" y-gap="12" cols="1 s:2" style="margin-top: 16px">
        <n-grid-item>
          <n-card title="内存详情" size="small">
            <n-descriptions :column="1" size="small">
              <n-descriptions-item label="总内存">
                {{ formatBytes(nodeData.mem_total) }}
              </n-descriptions-item>
              <n-descriptions-item label="空闲内存">
                {{ formatBytes(nodeData.mem_free) }}
              </n-descriptions-item>
              <n-descriptions-item label="缓冲区">
                {{ formatBytes(nodeData.mem_buff) }}
              </n-descriptions-item>
              <n-descriptions-item label="缓存">
                {{ formatBytes(nodeData.mem_cache) }}
              </n-descriptions-item>
            </n-descriptions>
          </n-card>
        </n-grid-item>
        
        <n-grid-item>
          <n-card title="Swap详情" size="small">
            <n-descriptions :column="1" size="small">
              <n-descriptions-item label="总Swap">
                {{ formatBytes(nodeData.swap_total) }}
              </n-descriptions-item>
              <n-descriptions-item label="已使用Swap">
                {{ formatBytes(nodeData.swap_used) }}
              </n-descriptions-item>
              <n-descriptions-item label="Swap换入">
                {{ formatBytes(nodeData.swap_in) }}
              </n-descriptions-item>
              <n-descriptions-item label="Swap换出">
                {{ formatBytes(nodeData.swap_out) }}
              </n-descriptions-item>
            </n-descriptions>
          </n-card>
        </n-grid-item>
      </n-grid>

      <!-- 磁盘信息 -->
      <n-card v-if="nodeData.disk_name" title="磁盘信息" style="margin-top: 16px">
        <n-descriptions :column="2" bordered>
          <n-descriptions-item label="磁盘名称">
            {{ nodeData.disk_name }}
          </n-descriptions-item>
          <n-descriptions-item label="总容量">
            {{ formatBytes(nodeData.disk_total) }}
          </n-descriptions-item>
          <n-descriptions-item label="已使用">
            {{ formatBytes(nodeData.disk_used) }}
          </n-descriptions-item>
          <n-descriptions-item label="使用率">
            <n-tag :type="getDiskTagType()">
              {{ formatPercent(nodeData.disk_used_percent) }}
            </n-tag>
          </n-descriptions-item>
          <n-descriptions-item label="磁盘IOPS">
            {{ nodeData.disk_iops || '-' }}
          </n-descriptions-item>
          <n-descriptions-item label="读取速度">
            {{ formatBytes(nodeData.disk_r) }}/s
          </n-descriptions-item>
          <n-descriptions-item label="写入速度">
            {{ formatBytes(nodeData.disk_w) }}/s
          </n-descriptions-item>
        </n-descriptions>
      </n-card>

      <!-- 网络信息 -->
      <n-card title="网络信息" style="margin-top: 16px">
        <n-descriptions :column="2" bordered>
          <n-descriptions-item label="接收速率">
            {{ formatBytes(nodeData.net_rx_kbps) }}/s
          </n-descriptions-item>
          <n-descriptions-item label="发送速率">
            {{ formatBytes(nodeData.net_tx_kbps) }}/s
          </n-descriptions-item>
          <n-descriptions-item label="总接收量">
            {{ formatBytes(nodeData.net_rx_kbytes * 1024) }}
          </n-descriptions-item>
          <n-descriptions-item label="总发送量">
            {{ formatBytes(nodeData.net_tx_kbytes * 1024) }}
          </n-descriptions-item>
        </n-descriptions>
      </n-card>

      <!-- 系统信息 -->
      <n-card title="系统信息" style="margin-top: 16px">
        <n-descriptions :column="2" bordered>
          <n-descriptions-item label="系统调用">
            {{ nodeData.system_in || '-' }}
          </n-descriptions-item>
          <n-descriptions-item label="上下文切换">
            {{ nodeData.system_cs || '-' }}
          </n-descriptions-item>
        </n-descriptions>
      </n-card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMessage } from 'naive-ui'
import { useMetricsStore } from '@/stores/metrics'
import { BarChartOutline } from '@vicons/ionicons5'

const route = useRoute()
const router = useRouter()
const message = useMessage()
const metricsStore = useMetricsStore()

const loading = ref(true)
const error = ref('')
const nodeData = ref(null)

const formatPercent = (value) => {
  if (value === null || value === undefined) return '-'
  return `${Number(value).toFixed(1)}%`
}

const formatBytes = (bytes) => {
  if (bytes === null || bytes === undefined) return '-'
  if (bytes === 0) return '0 B'
  
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString()
}

const calculateMemoryUsage = () => {
  if (!nodeData.value?.mem_total || !nodeData.value?.mem_free) return '-'
  const used = nodeData.value.mem_total - nodeData.value.mem_free
  const usage = used / nodeData.value.mem_total
  return formatPercent(usage * 100) // 这里需要乘以100，因为计算的是比例
}

const getMemoryColor = () => {
  if (!nodeData.value?.mem_total || !nodeData.value?.mem_free) return '#999'
  const used = nodeData.value.mem_total - nodeData.value.mem_free
  const usage = used / nodeData.value.mem_total
  
  if (usage > 0.85) return '#d03050'
  if (usage > 0.7) return '#f0a020'
  return '#18a058'
}

const getDiskTagType = () => {
  if (!nodeData.value?.disk_used_percent) return 'default'
  const usage = nodeData.value.disk_used_percent
  
  if (usage > 0.85) return 'error'
  if (usage > 0.7) return 'warning'
  return 'success'
}

const refreshData = async () => {
  await fetchNodeData()
  message.success('数据已刷新')
}

const fetchNodeData = async () => {
  loading.value = true
  error.value = ''
  
  const result = await metricsStore.fetchNodeLatestMetrics(route.params.ip)
  
  if (result.success) {
    nodeData.value = result.data
  } else {
    error.value = result.error
    message.error(result.error)
  }
  
  loading.value = false
}

onMounted(() => {
  fetchNodeData()
})
</script>

<style scoped>
.node-detail {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
<template>
  <div class="monitor-overview">
    <n-space vertical size="large">
      <!-- 系统总览统计 -->
      <n-card title="系统总览" :loading="metricsStore.loading">
        <template #header-extra>
          <n-button @click="refreshData">
            刷新
          </n-button>
        </template>
        
        <n-grid x-gap="12" y-gap="12" cols="1 s:2 m:4">
          <n-grid-item>
            <n-statistic label="活跃节点" :value="systemOverview?.active_nodes || 0">
              <template #prefix>
                <n-icon color="#18a058">
                  <ServerOutline />
                </n-icon>
              </template>
            </n-statistic>
          </n-grid-item>
          
          <n-grid-item>
            <n-statistic label="平均CPU使用率" :value="formatPercent(avgMetrics?.cpu_avg)">
              <template #prefix>
                <n-icon :color="getHealthColor(avgHealth?.cpu_score)">
                  <BarChartOutline />
                </n-icon>
              </template>
            </n-statistic>
          </n-grid-item>
          
          <n-grid-item>
            <n-statistic label="平均内存使用率" :value="formatPercent(avgMetrics?.memory_avg)">
              <template #prefix>
                <n-icon :color="getHealthColor(avgHealth?.memory_score)">
                  <BarChartOutline />
                </n-icon>
              </template>
            </n-statistic>
          </n-grid-item>
          
          <n-grid-item>
            <n-statistic label="平均磁盘使用率" :value="formatPercent(avgMetrics?.disk_avg)">
              <template #prefix>
                <n-icon :color="getHealthColor(avgHealth?.disk_score)">
                  <BarChartOutline />
                </n-icon>
              </template>
            </n-statistic>
          </n-grid-item>
        </n-grid>
      </n-card>

      <!-- 详细统计图表 -->
      <n-grid x-gap="12" y-gap="12" cols="1 s:2">
        <n-grid-item>
          <n-card title="资源使用率分布">
            <div ref="resourceChartRef" style="width: 100%; height: 300px;"></div>
          </n-card>
        </n-grid-item>
        
        <n-grid-item>
          <n-card title="系统健康度">
            <div ref="healthChartRef" style="width: 100%; height: 300px;"></div>
          </n-card>
        </n-grid-item>
      </n-grid>

      <!-- 健康度总览 -->
      <n-grid x-gap="12" y-gap="12" cols="1 s:2">
        <n-grid-item>
          <n-card title="系统健康度">
            <n-progress
              type="circle"
              :percentage="Math.round(avgHealth?.overall_score || 0)"
              :color="getHealthColor(avgHealth?.overall_score)"
              :stroke-width="10"
            >
              <div style="text-align: center">
                <div style="font-size: 24px; font-weight: bold">
                  {{ Math.round(avgHealth?.overall_score || 0) }}%
                </div>
                <div style="color: var(--n-text-color-3)">
                  {{ avgHealth?.status || '未知' }}
                </div>
              </div>
            </n-progress>
          </n-card>
        </n-grid-item>
        
        <n-grid-item>
          <n-card title="健康度详情">
            <n-space vertical>
              <n-space justify="space-between">
                <span>CPU健康度</span>
                <n-tag :type="getHealthTagType(avgHealth?.cpu_score)">
                  {{ Math.round(avgHealth?.cpu_score || 0) }}%
                </n-tag>
              </n-space>
              <n-space justify="space-between">
                <span>内存健康度</span>
                <n-tag :type="getHealthTagType(avgHealth?.memory_score)">
                  {{ Math.round(avgHealth?.memory_score || 0) }}%
                </n-tag>
              </n-space>
              <n-space justify="space-between">
                <span>磁盘健康度</span>
                <n-tag :type="getHealthTagType(avgHealth?.disk_score)">
                  {{ Math.round(avgHealth?.disk_score || 0) }}%
                </n-tag>
              </n-space>
              <n-space justify="space-between">
                <span>网络健康度</span>
                <n-tag :type="getHealthTagType(avgHealth?.network_score)">
                  {{ Math.round(avgHealth?.network_score || 0) }}%
                </n-tag>
              </n-space>
              <n-space justify="space-between">
                <span>Swap健康度</span>
                <n-tag :type="getHealthTagType(avgHealth?.swap_score)">
                  {{ Math.round(avgHealth?.swap_score || 0) }}%
                </n-tag>
              </n-space>
            </n-space>
          </n-card>
        </n-grid-item>
      </n-grid>

      <!-- 节点状态分布 -->
      <n-grid x-gap="12" y-gap="12" cols="1 s:2">
        <n-grid-item>
          <n-card title="节点状态分布">
            <div ref="nodeStatusChartRef" style="width: 100%; height: 300px;"></div>
          </n-card>
        </n-grid-item>
        
        <n-grid-item>
          <n-card title="资源使用TOP5趋势">
            <div ref="topNodesChartRef" style="width: 100%; height: 300px;"></div>
          </n-card>
        </n-grid-item>
      </n-grid>

      <!-- 资源使用排行 -->
      <n-grid x-gap="12" y-gap="12" cols="1 s:2">
        <n-grid-item>
          <n-card title="CPU使用率TOP5">
            <n-list>
              <n-list-item v-for="node in topNodes?.top_cpu?.slice(0, 5)" :key="node.ip">
                <n-space justify="space-between">
                  <span>{{ node.ip }}</span>
                  <n-button text @click="goToNode(node.ip)">
                    {{ formatPercent(node.latest_cpu_usage) }}
                  </n-button>
                </n-space>
              </n-list-item>
            </n-list>
          </n-card>
        </n-grid-item>
        
        <n-grid-item>
          <n-card title="内存使用率TOP5">
            <n-list>
              <n-list-item v-for="node in topNodes?.top_memory?.slice(0, 5)" :key="node.ip">
                <n-space justify="space-between">
                  <span>{{ node.ip }}</span>
                  <n-button text @click="goToNode(node.ip)">
                    {{ formatPercent(node.latest_memory_usage) }}
                  </n-button>
                </n-space>
              </n-list-item>
            </n-list>
          </n-card>
        </n-grid-item>
      </n-grid>

      <!-- 系统详细信息 -->
      <n-card title="系统详细信息">
        <n-descriptions :column="3" bordered>
          <n-descriptions-item label="活跃节点数">
            {{ systemOverview?.active_nodes || 0 }}
          </n-descriptions-item>
          <n-descriptions-item label="总节点数">
            {{ systemOverview?.total_nodes || 0 }}
          </n-descriptions-item>
          <n-descriptions-item label="数据更新时间">
            {{ formatDate(systemOverview?.inserted_at) }}
          </n-descriptions-item>
          <n-descriptions-item label="平均CPU使用率">
            {{ formatPercent(avgMetrics?.cpu_avg) }}
          </n-descriptions-item>
          <n-descriptions-item label="平均内存使用率">
            {{ formatPercent(avgMetrics?.memory_avg) }}
          </n-descriptions-item>
          <n-descriptions-item label="平均磁盘使用率">
            {{ formatPercent(avgMetrics?.disk_avg) }}
          </n-descriptions-item>
          <n-descriptions-item label="平均网络接收">
            {{ formatBytes(avgMetrics?.network_rx_avg) }}/s
          </n-descriptions-item>
          <n-descriptions-item label="平均网络发送">
            {{ formatBytes(avgMetrics?.network_tx_avg) }}/s
          </n-descriptions-item>
          <n-descriptions-item label="平均负载">
            {{ avgMetrics?.load_avg?.toFixed(2) || '-' }}
          </n-descriptions-item>
        </n-descriptions>
      </n-card>
    </n-space>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useMessage } from 'naive-ui'
import { useMetricsStore } from '@/stores/metrics'
import * as echarts from 'echarts'
import {
  ServerOutline,
  BarChartOutline
} from '@vicons/ionicons5'

const router = useRouter()
const message = useMessage()
const metricsStore = useMetricsStore()

// 图表引用
const resourceChartRef = ref(null)
const healthChartRef = ref(null)
const nodeStatusChartRef = ref(null)
const topNodesChartRef = ref(null)

// 图表实例
let resourceChart = null
let healthChart = null
let nodeStatusChart = null
let topNodesChart = null

const systemOverview = computed(() => metricsStore.systemOverview)
const avgMetrics = computed(() => systemOverview.value?.avg_metrics)
const avgHealth = computed(() => systemOverview.value?.health_overview?.average_health)
const topNodes = computed(() => metricsStore.topNodes)

// 修复百分比计算 - 数据已经是百分比格式，不需要再乘以100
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

const getHealthColor = (score) => {
  if (score === null || score === undefined) return '#999'
  if (score >= 80) return '#18a058'
  if (score >= 60) return '#f0a020'
  if (score >= 40) return '#d03050'
  return '#d03050'
}

const getHealthTagType = (score) => {
  if (score === null || score === undefined) return 'default'
  if (score >= 80) return 'success'
  if (score >= 60) return 'warning'
  if (score >= 40) return 'error'
  return 'error'
}

// 初始化资源使用率图表
const initResourceChart = () => {
  if (!resourceChartRef.value) return
  
  resourceChart = echarts.init(resourceChartRef.value)
  const option = {
    title: {
      text: '资源使用率',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      formatter: '{b}: {c}%'
    },
    radar: {
      indicator: [
        { name: 'CPU', max: 100 },
        { name: '内存', max: 100 },
        { name: '磁盘', max: 100 },
        { name: '网络', max: 100 }
      ]
    },
    series: [{
      type: 'radar',
      data: [{
        value: [
          avgMetrics.value?.cpu_avg || 0,
          avgMetrics.value?.memory_avg || 0,
          avgMetrics.value?.disk_avg || 0,
          (avgMetrics.value?.network_rx_avg || 0) / 100 // 假设网络需要转换
        ],
        name: '平均使用率',
        areaStyle: {
          color: 'rgba(24, 160, 88, 0.3)'
        }
      }]
    }]
  }
  resourceChart.setOption(option)
}

// 初始化健康度图表
const initHealthChart = () => {
  if (!healthChartRef.value) return
  
  healthChart = echarts.init(healthChartRef.value)
  const option = {
    title: {
      text: '系统健康度',
      left: 'center'
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c}%'
    },
    series: [{
      name: '健康度',
      type: 'gauge',
      detail: {
        formatter: '{value}%'
      },
      data: [{
        value: avgHealth.value?.overall_score || 0,
        name: '整体健康度'
      }]
    }]
  }
  healthChart.setOption(option)
}

// 初始化节点状态图表
const initNodeStatusChart = () => {
  if (!nodeStatusChartRef.value) return
  
  nodeStatusChart = echarts.init(nodeStatusChartRef.value)
  const option = {
    title: {
      text: '节点状态分布',
      left: 'center'
    },
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    series: [{
      name: '节点状态',
      type: 'pie',
      radius: '50%',
      data: [
        { value: systemOverview.value?.active_nodes || 0, name: '活跃节点' },
        { value: (systemOverview.value?.total_nodes || 0) - (systemOverview.value?.active_nodes || 0), name: '非活跃节点' }
      ],
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }]
  }
  nodeStatusChart.setOption(option)
}

// 初始化TOP节点图表
const initTopNodesChart = () => {
  if (!topNodesChartRef.value) return
  
  topNodesChart = echarts.init(topNodesChartRef.value)
  const cpuData = (topNodes.value?.top_cpu || []).slice(0, 5).map(node => ({
    name: node.ip,
    value: node.latest_cpu_usage || 0
  }))
  
  const memoryData = (topNodes.value?.top_memory || []).slice(0, 5).map(node => ({
    name: node.ip,
    value: node.latest_memory_usage || 0
  }))
  
  const option = {
    title: {
      text: '资源使用TOP5',
      left: 'center'
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    legend: {
      data: ['CPU使用率', '内存使用率'],
      top: 30
    },
    xAxis: {
      type: 'category',
      data: cpuData.map(item => item.name)
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: '{value}%'
      }
    },
    series: [
      {
        name: 'CPU使用率',
        type: 'bar',
        data: cpuData.map(item => item.value),
        itemStyle: {
          color: '#2080f0'
        }
      },
      {
        name: '内存使用率',
        type: 'bar',
        data: memoryData.map(item => item.value),
        itemStyle: {
          color: '#18a058'
        }
      }
    ]
  }
  topNodesChart.setOption(option)
}

// 初始化所有图表
const initCharts = () => {
  nextTick(() => {
    initResourceChart()
    initHealthChart()
    initNodeStatusChart()
    initTopNodesChart()
  })
}

// 更新所有图表
const updateCharts = () => {
  if (resourceChart) {
    resourceChart.setOption({
      series: [{
        data: [{
          value: [
            avgMetrics.value?.cpu_avg || 0,
            avgMetrics.value?.memory_avg || 0,
            avgMetrics.value?.disk_avg || 0,
            (avgMetrics.value?.network_rx_avg || 0) / 100
          ]
        }]
      }]
    })
  }
  
  if (healthChart) {
    healthChart.setOption({
      series: [{
        data: [{
          value: avgHealth.value?.overall_score || 0
        }]
      }]
    })
  }
  
  if (nodeStatusChart) {
    nodeStatusChart.setOption({
      series: [{
        data: [
          { value: systemOverview.value?.active_nodes || 0, name: '活跃节点' },
          { value: (systemOverview.value?.total_nodes || 0) - (systemOverview.value?.active_nodes || 0), name: '非活跃节点' }
        ]
      }]
    })
  }
  
  if (topNodesChart) {
    const cpuData = (topNodes.value?.top_cpu || []).slice(0, 5).map(node => ({
      name: node.ip,
      value: node.latest_cpu_usage || 0
    }))
    
    const memoryData = (topNodes.value?.top_memory || []).slice(0, 5).map(node => ({
      name: node.ip,
      value: node.latest_memory_usage || 0
    }))
    
    topNodesChart.setOption({
      xAxis: {
        data: cpuData.map(item => item.name)
      },
      series: [
        {
          data: cpuData.map(item => item.value)
        },
        {
          data: memoryData.map(item => item.value)
        }
      ]
    })
  }
}

const goToNode = (ip) => {
  router.push(`/dashboard/monitor/node/${ip}`)
}

const refreshData = async () => {
  await Promise.all([
    metricsStore.fetchSystemOverview(),
    metricsStore.fetchTopNodes()
  ])
  updateCharts()
  message.success('数据已刷新')
}

onMounted(() => {
  refreshData().then(() => {
    initCharts()
  })
  
  // 监听窗口大小变化
  window.addEventListener('resize', () => {
    resourceChart?.resize()
    healthChart?.resize()
    nodeStatusChart?.resize()
    topNodesChart?.resize()
  })
})
</script>

<style scoped>
.monitor-overview {
  max-width: 1200px;
  margin: 0 auto;
}
</style>
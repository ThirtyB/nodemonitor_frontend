import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/utils/api'

export const useMetricsStore = defineStore('metrics', () => {
  const metrics = ref([])
  const nodes = ref([])
  const systemOverview = ref(null)
  const topNodes = ref(null)
  const loading = ref(false)

  // 获取监控数据列表
  const fetchMetrics = async (params = {}) => {
    loading.value = true
    try {
      const response = await api.get('/metrics/', { params })
      metrics.value = response.data
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '获取监控数据失败' 
      }
    } finally {
      loading.value = false
    }
  }

  // 获取所有节点IP列表
  const fetchNodes = async () => {
    try {
      const response = await api.get('/metrics/nodes')
      nodes.value = response.data
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '获取节点列表失败' 
      }
    }
  }

  // 获取特定节点的监控数据
  const fetchNodeMetrics = async (ip, params = {}) => {
    try {
      const response = await api.get(`/metrics/node/${ip}`, { params })
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '获取节点监控数据失败' 
      }
    }
  }

  // 获取特定节点最新数据
  const fetchNodeLatestMetrics = async (ip) => {
    try {
      const response = await api.get(`/metrics/node/${ip}/latest`)
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '获取节点最新数据失败' 
      }
    }
  }

  // 获取特定节点历史数据
  const fetchNodeHistory = async (ip, startTime, endTime, params = {}) => {
    try {
      const response = await api.get(`/metrics/node/${ip}/history`, {
        params: {
          start_time: startTime,
          end_time: endTime,
          ...params
        }
      })
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '获取节点历史数据失败' 
      }
    }
  }

  // 获取系统总览统计
  const fetchSystemOverview = async () => {
    try {
      const response = await api.get('/metrics/stats/overview')
      systemOverview.value = response.data
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '获取系统总览失败' 
      }
    }
  }

  // 获取单节点统计
  const fetchNodeStats = async (ip) => {
    try {
      const response = await api.get(`/metrics/stats/node/${ip}`)
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '获取节点统计失败' 
      }
    }
  }

  // 获取资源使用排行
  const fetchTopNodes = async (params = {}) => {
    try {
      const response = await api.get('/metrics/stats/top', { params })
      topNodes.value = response.data
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '获取资源排行失败' 
      }
    }
  }

  return {
    metrics,
    nodes,
    systemOverview,
    topNodes,
    loading,
    fetchMetrics,
    fetchNodes,
    fetchNodeMetrics,
    fetchNodeLatestMetrics,
    fetchNodeHistory,
    fetchSystemOverview,
    fetchNodeStats,
    fetchTopNodes
  }
})
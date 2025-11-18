import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/utils/api'

export const useAlertsStore = defineStore('alerts', () => {
  const alerts = ref([])
  const rules = ref([])
  const loading = ref(false)

  // 获取告警列表
  const fetchAlerts = async (params = {}) => {
    loading.value = true
    try {
      const response = await api.get('/alerts/', { params })
      alerts.value = response.data
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '获取告警列表失败' 
      }
    } finally {
      loading.value = false
    }
  }

  // 获取单个告警
  const getAlert = async (alertId) => {
    try {
      const response = await api.get(`/alerts/${alertId}`)
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '获取告警详情失败' 
      }
    }
  }

  // 解决告警
  const resolveAlert = async (alertId) => {
    try {
      const response = await api.put(`/alerts/${alertId}/resolve`)
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '解决告警失败' 
      }
    }
  }

  // 获取告警规则列表
  const fetchRules = async (params = {}) => {
    try {
      const response = await api.get('/alerts/rules', { params })
      rules.value = response.data
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '获取告警规则失败' 
      }
    }
  }

  // 获取单个告警规则
  const getRule = async (ruleId) => {
    try {
      const response = await api.get(`/alerts/rules/${ruleId}`)
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '获取告警规则详情失败' 
      }
    }
  }

  // 创建告警规则
  const createRule = async (ruleData) => {
    try {
      const response = await api.post('/alerts/rules', ruleData)
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '创建告警规则失败' 
      }
    }
  }

  // 更新告警规则
  const updateRule = async (ruleId, ruleData) => {
    try {
      const response = await api.put(`/alerts/rules/${ruleId}`, ruleData)
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '更新告警规则失败' 
      }
    }
  }

  // 删除告警规则
  const deleteRule = async (ruleId) => {
    try {
      const response = await api.delete(`/alerts/rules/${ruleId}`)
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '删除告警规则失败' 
      }
    }
  }

  // 获取活跃的告警规则
  const fetchActiveRules = async () => {
    try {
      const response = await api.get('/alerts/rules/active')
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '获取活跃告警规则失败' 
      }
    }
  }

  return {
    alerts,
    rules,
    loading,
    fetchAlerts,
    getAlert,
    resolveAlert,
    fetchRules,
    getRule,
    createRule,
    updateRule,
    deleteRule,
    fetchActiveRules
  }
})
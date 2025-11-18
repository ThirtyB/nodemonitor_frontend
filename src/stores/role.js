import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/utils/api'

export const useRoleStore = defineStore('role', () => {
  const roles = ref([])
  const loading = ref(false)
  const total = ref(0)

  const fetchRoles = async (params = {}) => {
    loading.value = true
    try {
      const response = await api.get('/roles/', { params })
      roles.value = response.data
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '获取角色列表失败' 
      }
    } finally {
      loading.value = false
    }
  }

  const createRole = async (roleData) => {
    try {
      const response = await api.post('/roles/', roleData)
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '创建角色失败' 
      }
    }
  }

  const getRole = async (roleId) => {
    try {
      const response = await api.get(`/roles/${roleId}`)
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '获取角色信息失败' 
      }
    }
  }

  return {
    roles,
    loading,
    total,
    fetchRoles,
    createRole,
    getRole
  }
})
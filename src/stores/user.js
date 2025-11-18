import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/utils/api'

export const useUserStore = defineStore('user', () => {
  const users = ref([])
  const loading = ref(false)
  const total = ref(0)

  const fetchUsers = async (params = {}) => {
    loading.value = true
    try {
      const response = await api.get('/users/', { params })
      users.value = response.data
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '获取用户列表失败' 
      }
    } finally {
      loading.value = false
    }
  }

  const createUser = async (userData) => {
    try {
      const response = await api.post('/users/', userData)
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '创建用户失败' 
      }
    }
  }

  const getUser = async (userId) => {
    try {
      const response = await api.get(`/users/${userId}`)
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '获取用户信息失败' 
      }
    }
  }

  return {
    users,
    loading,
    total,
    fetchUsers,
    createUser,
    getUser
  }
})
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/utils/api'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token'))
  const user = ref(null)
  const loading = ref(false)

  const isAuthenticated = computed(() => !!token.value)

  const hasPermission = (permission) => {
    if (!user.value?.role?.permissions) {
      console.log('No permissions found for user:', user.value)
      return false
    }
    const permissions = user.value.role.permissions
    console.log('Checking permission:', permission, 'Available permissions:', permissions)
    
    // 如果权限是 "all"，则拥有所有权限
    if (permissions === 'all') {
      console.log('User has all permissions')
      return true
    }
    
    if (typeof permissions === 'string') {
      const permissionList = permissions.split(',').map(p => p.trim())
      const hasPermission = permissionList.includes(permission)
      console.log('Permission check result:', hasPermission)
      return hasPermission
    }
    const hasPermission = permissions.includes(permission)
    console.log('Permission check result:', hasPermission)
    return hasPermission
  }

  const login = async (credentials) => {
    loading.value = true
    try {
      const formData = new FormData()
      formData.append('username', credentials.username)
      formData.append('password', credentials.password)
      formData.append('grant_type', 'password')

      const response = await api.post('/auth/login', formData, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      })

      token.value = response.data.access_token
      localStorage.setItem('token', response.data.access_token)
      
      // 尝试获取用户信息，但不阻止登录流程
      const userResult = await fetchUser()
      if (!userResult.success) {
        console.warn('获取用户信息失败:', userResult.error)
      }
      
      return { success: true }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '登录失败' 
      }
    } finally {
      loading.value = false
    }
  }

  const register = async (userData) => {
    loading.value = true
    try {
      const response = await api.post('/auth/register', userData)
      return { success: true, data: response.data }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || '注册失败' 
      }
    } finally {
      loading.value = false
    }
  }

  const fetchUser = async () => {
    try {
      const response = await api.get('/users/me')
      user.value = response.data
      return { success: true, data: response.data }
    } catch (error) {
      // 只有在 token 无效时才登出
      if (error.response?.status === 401) {
        logout()
      }
      return { success: false, error: error.response?.data?.detail || '获取用户信息失败' }
    }
  }

  const logout = () => {
    token.value = null
    user.value = null
    localStorage.removeItem('token')
  }

  return {
    token,
    user,
    loading,
    isAuthenticated,
    hasPermission,
    login,
    register,
    fetchUser,
    logout
  }
})
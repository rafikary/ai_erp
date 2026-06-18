import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '@/types/auth'
import apiClient from '@/services/api'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string | null>(localStorage.getItem('eos_token'))

  const isAuthenticated = computed(() => !!token.value && !!user.value)

  async function login(credentials: { email: string; password: string }): Promise<void> {
    try {
      const response = await apiClient.post('/auth/login', credentials)
      const { access_token, user: user_data } = response.data
      user.value = user_data
      token.value = access_token
      localStorage.setItem('eos_token', access_token)
      localStorage.setItem('eos_user', JSON.stringify(user_data))
    } catch (error: any) {
      const msg = error.response?.data?.detail || error.message || 'Login failed'
      throw new Error(msg)
    }
  }

  function logout() {
    user.value = null
    token.value = null
    localStorage.removeItem('eos_token')
    localStorage.removeItem('eos_user')
  }

  function restoreSession() {
    const storedUser = localStorage.getItem('eos_user')
    if (storedUser && token.value) {
      try {
        user.value = JSON.parse(storedUser)
      } catch {
        logout()
      }
    }
  }

  // Restore on init
  restoreSession()

  return { user, token, isAuthenticated, login, logout }
})

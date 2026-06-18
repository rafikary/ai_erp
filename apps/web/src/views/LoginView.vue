<template>
  <div class="min-h-screen bg-surface flex items-center justify-center p-4 relative overflow-hidden">
    <!-- Background effects -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute -top-40 -right-40 w-96 h-96 bg-brand-600/20 rounded-full blur-3xl" />
      <div class="absolute -bottom-40 -left-40 w-96 h-96 bg-violet-600/15 rounded-full blur-3xl" />
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-900/10 rounded-full blur-3xl" />
    </div>

    <!-- Grid pattern overlay -->
    <div class="absolute inset-0 opacity-[0.03]" style="background-image: url('data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2232%22 height=%2232%22><path d=%22M0 0h32v32H0z%22 fill=%22none%22 stroke=%22white%22 stroke-width=%220.5%22/></svg>')" />

    <div class="relative w-full max-w-md animate-fade-in">
      <!-- Logo -->
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-brand shadow-glow mb-5">
          <span class="text-white font-black text-2xl">E</span>
        </div>
        <h1 class="text-2xl font-bold text-white">Enterprise OPS Platform</h1>
        <p class="text-gray-500 mt-1.5 text-sm">Sign in to your workspace</p>
      </div>

      <!-- Login card -->
      <div class="card-glass p-8">
        <form @submit.prevent="handleLogin" class="space-y-5">
          <!-- Email -->
          <div>
            <label class="block text-xs font-medium text-gray-400 mb-1.5" for="email">
              Email Address
            </label>
            <div class="relative">
              <Mail :size="15" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                id="email"
                v-model="form.email"
                type="email"
                class="input-field pl-10"
                placeholder="admin@company.com"
                autocomplete="email"
                required
              />
            </div>
          </div>

          <!-- Password -->
          <div>
            <label class="block text-xs font-medium text-gray-400 mb-1.5" for="password">
              Password
            </label>
            <div class="relative">
              <Lock :size="15" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                id="password"
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                class="input-field pl-10 pr-10"
                placeholder="••••••••"
                autocomplete="current-password"
                required
              />
              <button
                type="button"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                @click="showPassword = !showPassword"
              >
                <Eye v-if="!showPassword" :size="15" />
                <EyeOff v-else :size="15" />
              </button>
            </div>
          </div>

          <!-- Remember + Forgot -->
          <div class="flex items-center justify-between">
            <label class="flex items-center gap-2 cursor-pointer">
              <input
                v-model="form.remember"
                type="checkbox"
                class="w-4 h-4 rounded border-surface-300 bg-surface-100 text-brand-500 focus:ring-brand-500 focus:ring-offset-surface"
              />
              <span class="text-xs text-gray-400">Remember me</span>
            </label>
            <button type="button" class="text-xs text-brand-400 hover:text-brand-300 transition-colors">
              Forgot password?
            </button>
          </div>

          <!-- Error message -->
          <transition name="error">
            <div
              v-if="errorMsg"
              class="flex items-center gap-2.5 p-3 bg-red-500/10 border border-red-500/20 rounded-lg"
            >
              <AlertCircle :size="15" class="text-red-400 shrink-0" />
              <p class="text-xs text-red-400">{{ errorMsg }}</p>
            </div>
          </transition>

          <!-- Submit -->
          <button
            type="submit"
            :disabled="loading"
            class="btn-primary w-full justify-center py-3 text-sm"
          >
            <Loader2 v-if="loading" :size="16" class="animate-spin" />
            <LogIn v-else :size="16" />
            {{ loading ? 'Authenticating…' : 'Sign In' }}
          </button>
        </form>

        <!-- Demo hint -->
        <div class="mt-6 pt-5 border-t border-surface-200">
          <p class="text-xs text-gray-600 text-center mb-3">Demo credentials</p>
          <div class="flex gap-2">
            <button
              class="flex-1 py-2 text-xs text-gray-400 bg-surface-100 hover:bg-surface-200 border border-surface-300 rounded-lg transition-all"
              @click="fillDemo('admin@eos.dev', 'admin123')"
            >
              Admin
            </button>
            <button
              class="flex-1 py-2 text-xs text-gray-400 bg-surface-100 hover:bg-surface-200 border border-surface-300 rounded-lg transition-all"
              @click="fillDemo('manager@eos.dev', 'mgr123')"
            >
              Manager
            </button>
            <button
              class="flex-1 py-2 text-xs text-gray-400 bg-surface-100 hover:bg-surface-200 border border-surface-300 rounded-lg transition-all"
              @click="fillDemo('operator@eos.dev', 'ops123')"
            >
              Operator
            </button>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <p class="text-center text-xs text-gray-700 mt-6">
        © {{ new Date().getFullYear() }} Enterprise OPS Platform — All rights reserved
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Mail, Lock, Eye, EyeOff, LogIn, Loader2, AlertCircle } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

const loading = ref(false)
const showPassword = ref(false)
const errorMsg = ref('')

const form = ref({
  email: '',
  password: '',
  remember: false,
})

function fillDemo(email: string, password: string) {
  form.value.email = email
  form.value.password = password
}

async function handleLogin() {
  errorMsg.value = ''
  loading.value = true
  try {
    await auth.login({ email: form.value.email, password: form.value.password })
    router.push('/')
  } catch (err: unknown) {
    errorMsg.value = err instanceof Error ? err.message : 'Login failed. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.error-enter-active, .error-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.error-enter-from, .error-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>

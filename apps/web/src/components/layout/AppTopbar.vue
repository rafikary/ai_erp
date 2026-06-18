<template>
  <header class="h-16 shrink-0 flex items-center justify-between px-6 bg-surface-50/80 backdrop-blur-sm border-b border-surface-200">
    <!-- Left: Mobile toggle + Breadcrumb -->
    <div class="flex items-center gap-4">
      <button
        class="lg:hidden btn-ghost p-2"
        @click="ui.toggleMobileSidebar"
      >
        <Menu :size="20" />
      </button>

      <div class="hidden sm:flex items-center gap-2 text-sm">
        <span class="text-gray-500">Enterprise OPS</span>
        <ChevronRight :size="14" class="text-gray-600" />
        <span class="text-gray-200 font-medium capitalize">{{ currentPageLabel }}</span>
      </div>
    </div>

    <!-- Right: Actions -->
    <div class="flex items-center gap-2">
      <!-- Search -->
      <button class="btn-ghost hidden md:flex gap-2 items-center px-3 py-2 text-gray-500 hover:text-gray-300">
        <Search :size="16" />
        <span class="text-xs text-gray-600">⌘K</span>
      </button>

      <!-- Notifications -->
      <button class="btn-ghost relative p-2">
        <Bell :size="18" />
        <span class="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-brand-500 rounded-full" />
      </button>

      <!-- Status indicator -->
      <div class="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
        <div class="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse-slow" />
        <span class="text-xs text-emerald-400 font-medium">System Online</span>
      </div>

      <!-- User menu -->
      <div class="relative" ref="userMenuRef">
        <button
          class="flex items-center gap-2 pl-3 pr-2 py-1.5 bg-surface-100 hover:bg-surface-200 border border-surface-300 rounded-lg transition-all duration-200"
          @click="userMenuOpen = !userMenuOpen"
        >
          <div class="w-7 h-7 rounded-lg bg-gradient-brand flex items-center justify-center text-white text-xs font-bold">
            {{ userInitial }}
          </div>
          <div class="hidden sm:block text-left">
            <p class="text-xs font-medium text-gray-200 leading-tight">{{ auth.user?.name }}</p>
            <p class="text-xs text-gray-500 leading-tight capitalize">{{ auth.user?.role }}</p>
          </div>
          <ChevronDown :size="14" class="text-gray-500 ml-1" />
        </button>

        <!-- Dropdown -->
        <transition name="dropdown">
          <div
            v-if="userMenuOpen"
            class="absolute right-0 top-full mt-2 w-52 bg-surface-50 border border-surface-200 rounded-xl shadow-card z-50 overflow-hidden"
          >
            <div class="px-4 py-3 border-b border-surface-200">
              <p class="text-sm font-medium text-gray-200">{{ auth.user?.name }}</p>
              <p class="text-xs text-gray-500 mt-0.5">{{ auth.user?.email }}</p>
            </div>
            <div class="p-1.5">
              <button class="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-surface-100 rounded-lg transition-all">
                <User :size="14" />
                Profile Settings
              </button>
              <button
                class="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all"
                @click="handleLogout"
              >
                <LogOut :size="14" />
                Sign Out
              </button>
            </div>
          </div>
        </transition>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { onClickOutside } from '@vueuse/core'
import { Menu, Bell, Search, ChevronRight, ChevronDown, User, LogOut } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'

const auth = useAuthStore()
const ui = useUiStore()
const router = useRouter()
const route = useRoute()

const userMenuOpen = ref(false)
const userMenuRef = ref<HTMLElement | null>(null)

onClickOutside(userMenuRef, () => {
  userMenuOpen.value = false
})

const userInitial = computed(() => auth.user?.name?.charAt(0).toUpperCase() ?? 'U')

const currentPageLabel = computed(() => {
  const name = route.name?.toString() ?? 'dashboard'
  return name.replace(/-/g, ' ')
})

function handleLogout() {
  auth.logout()
  router.push('/login')
}
</script>

<style scoped>
.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>

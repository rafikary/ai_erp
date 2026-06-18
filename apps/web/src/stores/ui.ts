import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUiStore = defineStore('ui', () => {
  const sidebarCollapsed = ref(false)
  const sidebarMobileOpen = ref(false)
  const activeModule = ref('dashboard')

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function toggleMobileSidebar() {
    sidebarMobileOpen.value = !sidebarMobileOpen.value
  }

  function setActiveModule(module: string) {
    activeModule.value = module
    sidebarMobileOpen.value = false
  }

  return { sidebarCollapsed, sidebarMobileOpen, activeModule, toggleSidebar, toggleMobileSidebar, setActiveModule }
})

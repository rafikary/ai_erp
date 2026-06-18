<template>
  <div class="flex h-screen overflow-hidden bg-surface">
    <!-- Mobile overlay -->
    <div
      v-if="ui.sidebarMobileOpen"
      class="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm lg:hidden"
      @click="ui.toggleMobileSidebar"
    />

    <!-- Sidebar -->
    <AppSidebar />

    <!-- Main content -->
    <div class="flex flex-col flex-1 min-w-0 overflow-hidden">
      <!-- Topbar -->
      <AppTopbar />

      <!-- Page content -->
      <main class="flex-1 overflow-y-auto p-6">
        <div class="max-w-[1600px] mx-auto animate-fade-in">
          <router-view />
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiStore } from '@/stores/ui'
import AppSidebar from '@/components/layout/AppSidebar.vue'
import AppTopbar from '@/components/layout/AppTopbar.vue'

const ui = useUiStore()
</script>

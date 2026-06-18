<template>
  <aside
    :class="[
      'fixed lg:relative z-30 h-full flex flex-col bg-surface-50 border-r border-surface-200 transition-all duration-300 ease-in-out',
      ui.sidebarCollapsed ? 'w-[72px]' : 'w-[268px]',
      ui.sidebarMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
    ]"
  >
    <!-- Logo -->
    <div class="flex items-center gap-3 px-4 h-16 border-b border-surface-200 shrink-0">
      <div class="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-brand shadow-glow-sm shrink-0">
        <span class="text-white font-bold text-base">E</span>
      </div>
      <transition name="fade-width">
        <div v-if="!ui.sidebarCollapsed" class="overflow-hidden">
          <p class="text-white font-bold text-sm leading-tight whitespace-nowrap">Enterprise OPS</p>
          <p class="text-brand-400 text-xs font-medium whitespace-nowrap">Platform v1.0</p>
        </div>
      </transition>
    </div>

    <!-- Nav -->
    <nav class="flex-1 overflow-y-auto py-3 px-2">

      <!-- ═══ AI LAYER (teratas) ═══ -->
      <template v-if="!ui.sidebarCollapsed">
        <p class="section-label-ai">
          <span class="inline-block w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse-slow shrink-0" />
          Sistem AI
        </p>
      </template>
      <div v-else class="my-2 border-t border-brand-500/30" />

      <div class="space-y-0.5">
        <NavItem
          v-for="item in aiNav"
          :key="item.route"
          :item="item"
          :collapsed="ui.sidebarCollapsed"
          :ai="true"
        />
      </div>

      <!-- Divider -->
      <div class="my-3 border-t border-surface-200/60 mx-1" />

      <!-- ═══ RINGKASAN ═══ -->
      <template v-if="!ui.sidebarCollapsed">
        <p class="section-label">Ringkasan</p>
      </template>
      <div v-else class="my-2 border-t border-surface-200" />

      <div class="space-y-0.5">
        <NavItem
          v-for="item in overviewNav"
          :key="item.route"
          :item="item"
          :collapsed="ui.sidebarCollapsed"
        />
      </div>

      <!-- Divider -->
      <div class="my-3 border-t border-surface-200/60 mx-1" v-if="aiStore.entities.length > 0" />

      <!-- ═══ MODUL AI DINAMIS (METADATA) ═══ -->
      <template v-if="!ui.sidebarCollapsed && aiStore.entities.length > 0">
        <p class="section-label text-indigo-400">Modul Dinamis (Hasil AI)</p>
      </template>
      <div v-else-if="aiStore.entities.length > 0" class="my-2 border-t border-indigo-500/20" />

      <div v-if="aiStore.entities.length > 0" class="space-y-0.5">
        <button
          v-for="ent in aiStore.entities"
          :key="ent.id"
          class="w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg text-gray-400 hover:text-white hover:bg-surface-100 transition-all"
          @click="router.push(`/dynamic/${ent.id}`)"
        >
          <Database :size="14" class="text-indigo-400 shrink-0" />
          <span v-if="!ui.sidebarCollapsed" class="truncate">{{ ent.label }}</span>
        </button>
      </div>

      <!-- Divider -->
      <div class="my-3 border-t border-surface-200/60 mx-1" />

      <!-- ═══ MOCKUP SIMULASI (TARGET UI) ═══ -->
      <template v-if="!ui.sidebarCollapsed">
        <p class="section-label text-amber-500/80">Mockup Simulasi (Target UI)</p>
      </template>
      <div v-else class="my-2 border-t border-surface-200" />

      <div class="space-y-0.5">
        <NavItem
          v-for="item in mockupNav"
          :key="item.route"
          :item="item"
          :collapsed="ui.sidebarCollapsed"
        />
      </div>

      <!-- ═══ SISTEM ═══ -->
      <template v-if="!ui.sidebarCollapsed">
        <p class="section-label">Sistem</p>
      </template>
      <div v-else class="my-2 border-t border-surface-200" />

      <div class="space-y-0.5">
        <NavItem
          v-for="item in systemNav"
          :key="item.route"
          :item="item"
          :collapsed="ui.sidebarCollapsed"
        />
      </div>
    </nav>

    <!-- Collapse toggle -->
    <div class="p-2 border-t border-surface-200 shrink-0">
      <button
        class="w-full flex items-center justify-center gap-2 py-2 text-gray-500 hover:text-white hover:bg-surface-100 rounded-lg transition-all duration-200"
        @click="ui.toggleSidebar"
      >
        <ChevronLeft v-if="!ui.sidebarCollapsed" :size="16" />
        <ChevronRight v-else :size="16" />
        <span v-if="!ui.sidebarCollapsed" class="text-xs">Sembunyikan</span>
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { ChevronLeft, ChevronRight, Database } from 'lucide-vue-next'
import { useUiStore } from '@/stores/ui'
import { useAIStore } from '@/stores/ai'
import { useRouter } from 'vue-router'
import NavItem from '@/components/layout/NavItem.vue'

const ui = useUiStore()
const aiStore = useAIStore()
const router = useRouter()

const aiNav = [
  { label: 'Asisten AI',        icon: 'Bot',         route: '/ai-assistant'  },
  { label: 'Studio AI',         icon: 'Wand2',       route: '/ai-studio'     },
  { label: 'Pusat Pengetahuan', icon: 'BookMarked',  route: '/knowledge-base'},
  { label: 'Mesin Metadata',    icon: 'Layers',      route: '/metadata'      },
  { label: 'Mesin Aturan',      icon: 'GitBranch',   route: '/rule-engine'   },
]

const overviewNav = [
  { label: 'Dashboard',    icon: 'LayoutDashboard', route: '/'          },
]

const mockupNav = [
  { label: 'Persetujuan',  icon: 'CheckSquare',     route: '/approvals' },
  { label: 'Laporan',      icon: 'BarChart3',       route: '/reports'   },
  { label: 'Data Master',  icon: 'Database',        route: '/master-data' },
  { label: 'Pembelian',    icon: 'ShoppingCart',    route: '/purchasing'  },
  { label: 'Inventaris',   icon: 'Package',         route: '/inventory'   },
  { label: 'Penjualan',    icon: 'TrendingUp',      route: '/sales'       },
  { label: 'Produksi',     icon: 'Factory',         route: '/production'  },
  { label: 'Akuntansi',    icon: 'BookOpen',        route: '/accounting' },
]

const systemNav = [
  { label: 'Admin', icon: 'Settings', route: '/admin' },
]
</script>

<style scoped>
.fade-width-enter-active,
.fade-width-leave-active {
  transition: opacity 0.2s ease, max-width 0.3s ease;
}
.fade-width-enter-from,
.fade-width-leave-to {
  opacity: 0;
  max-width: 0;
}
.fade-width-enter-to,
.fade-width-leave-from {
  opacity: 1;
  max-width: 200px;
}

/* AI section label — glowing purple */
.section-label-ai {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.65rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #818cf8;
  padding: 0 12px;
  margin-bottom: 6px;
  margin-top: 2px;
}

/* Regular section label */
.section-label {
  font-size: 0.65rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #6b7280;
  padding: 0 12px;
  margin-bottom: 6px;
  margin-top: 2px;
}
</style>

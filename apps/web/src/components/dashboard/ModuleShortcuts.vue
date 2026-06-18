<template>
  <div class="card">
    <div class="flex items-center justify-between mb-5">
      <div>
        <h3 class="text-base font-semibold text-white">Pintasan Modul</h3>
        <p class="text-xs text-gray-500 mt-0.5">Akses cepat ke operasional utama</p>
      </div>
    </div>

    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
      <router-link
        v-for="mod in modules"
        :key="mod.id"
        :to="mod.route"
        class="flex flex-col items-center gap-2.5 p-4 bg-surface-100/50 border border-surface-200/50 rounded-xl hover:border-brand-500/40 hover:bg-surface-100 hover:shadow-glow-sm transition-all duration-200 group"
      >
        <div
          class="w-11 h-11 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-110"
          :style="{ background: mod.color }"
        >
          <component :is="getIcon(mod.icon)" :size="20" class="text-white" />
        </div>
        <span class="text-xs font-medium text-gray-300 group-hover:text-white text-center leading-tight transition-colors">
          {{ mod.name }}
        </span>
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import * as LucideIcons from 'lucide-vue-next'

function getIcon(name: string) {
  return (LucideIcons as Record<string, unknown>)[name] || LucideIcons.Circle
}

const modules = [
  { id: 'master',     name: 'Data Master',  icon: 'Database',     route: '/master-data', color: 'linear-gradient(135deg,#6366f1,#8b5cf6)' },
  { id: 'purchasing', name: 'Pembelian',    icon: 'ShoppingCart', route: '/purchasing',  color: 'linear-gradient(135deg,#0ea5e9,#6366f1)' },
  { id: 'inventory',  name: 'Inventaris',   icon: 'Package',      route: '/inventory',   color: 'linear-gradient(135deg,#10b981,#059669)' },
  { id: 'sales',      name: 'Penjualan',    icon: 'TrendingUp',   route: '/sales',       color: 'linear-gradient(135deg,#f59e0b,#d97706)' },
  { id: 'accounting', name: 'Akuntansi',    icon: 'BookOpen',     route: '/accounting',  color: 'linear-gradient(135deg,#8b5cf6,#7c3aed)' },
  { id: 'production', name: 'Produksi',     icon: 'Factory',      route: '/production',  color: 'linear-gradient(135deg,#ef4444,#dc2626)' },
  { id: 'approvals',  name: 'Persetujuan',  icon: 'CheckSquare',  route: '/approvals',   color: 'linear-gradient(135deg,#14b8a6,#0d9488)' },
  { id: 'reports',    name: 'Laporan',      icon: 'BarChart3',    route: '/reports',     color: 'linear-gradient(135deg,#ec4899,#db2777)' },
  { id: 'ai',         name: 'Asisten AI',   icon: 'Bot',          route: '/ai-assistant',color: 'linear-gradient(135deg,#6366f1,#06b6d4)' },
  { id: 'admin',      name: 'Admin',        icon: 'Settings',     route: '/admin',       color: 'linear-gradient(135deg,#64748b,#475569)' },
]
</script>

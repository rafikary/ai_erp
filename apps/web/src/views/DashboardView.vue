<template>
  <div class="space-y-6">
    <!-- Page header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-white">
          {{ sapaan }}, <span class="text-gradient">{{ auth.user?.name?.split(' ')[0] }}</span> 👋
        </h1>
        <p class="text-gray-500 mt-1 text-sm">
          {{ formattedDate }} — Berikut ringkasan operasional Anda hari ini.
        </p>
      </div>
      <div class="flex gap-2">
        <button class="btn-secondary">
          <RefreshCw :size="14" />
          Perbarui
        </button>
        <button class="btn-primary">
          <Plus :size="14" />
          Transaksi Baru
        </button>
      </div>
    </div>

    <!-- Stat Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <StatCard v-for="card in statCards" :key="card.id" :card="card" />
    </div>

    <!-- Module Shortcuts -->
    <ModuleShortcuts />

    <!-- Activity + Approvals -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <RecentActivity />
      <ApprovalQueue />
    </div>

    <!-- System Status Bar -->
    <div class="card flex flex-wrap items-center justify-between gap-4 py-4">
      <div class="flex items-center gap-6 flex-wrap">
        <div v-for="service in systemStatus" :key="service.name" class="flex items-center gap-2">
          <div class="w-2 h-2 rounded-full" :class="service.ok ? 'bg-emerald-400 animate-pulse-slow' : 'bg-red-400'" />
          <span class="text-xs text-gray-400">{{ service.name }}</span>
          <span class="text-xs font-medium" :class="service.ok ? 'text-emerald-400' : 'text-red-400'">
            {{ service.ok ? 'Online' : 'Offline' }}
          </span>
        </div>
      </div>
      <p class="text-xs text-gray-600">Sinkronisasi terakhir: {{ new Date().toLocaleTimeString('id-ID') }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { RefreshCw, Plus } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import apiClient from '@/services/api'
import StatCard from '@/components/dashboard/StatCard.vue'
import RecentActivity from '@/components/dashboard/RecentActivity.vue'
import ApprovalQueue from '@/components/dashboard/ApprovalQueue.vue'
import ModuleShortcuts from '@/components/dashboard/ModuleShortcuts.vue'
import type { StatCard as StatCardType } from '@/types/dashboard'

const auth = useAuthStore()

const now = new Date()

const sapaan = computed(() => {
  const h = now.getHours()
  if (h < 12) return 'Selamat pagi'
  if (h < 15) return 'Selamat siang'
  if (h < 18) return 'Selamat sore'
  return 'Selamat malam'
})

const formattedDate = computed(() =>
  now.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
)

// Catatan: di Indonesia, M = Miliar (Billion), Jt/Juta = Million
const statCards: StatCardType[] = [
  { id: '1', label: 'Total Pendapatan (Bulan Ini)', value: 'Rp 4,82 Miliar', change: 12.4, changeLabel: 'vs bulan lalu',   icon: 'DollarSign',   color: 'emerald' },
  { id: '2', label: 'Purchase Order Aktif',         value: '142',            change: -3.1, changeLabel: 'vs bulan lalu',   icon: 'ShoppingCart', color: 'brand'   },
  { id: '3', label: 'Nilai Inventaris',             value: 'Rp 1,23 Miliar', change: 5.7,  changeLabel: 'vs bulan lalu',   icon: 'Package',      color: 'violet'  },
  { id: '4', label: 'Menunggu Persetujuan',         value: '28',             change: 8.3,  changeLabel: 'vs kemarin',      icon: 'Clock',        color: 'amber'   },
]

const systemStatus = ref([
  { name: 'API Server',    ok: false },
  { name: 'Database',      ok: false },
  { name: 'Layanan AI',    ok: false },
  { name: 'Penyimpanan',   ok: true  },
  { name: 'Layanan Email', ok: false },
])

const checkHealth = async () => {
  try {
    const res = await apiClient.get('/health/ready')
    const data = res.data
    systemStatus.value = [
      { name: 'API Server',    ok: true },
      { name: 'Database',      ok: data.database === 'online' },
      { name: 'Layanan AI',    ok: data.ai_service === 'online' },
      { name: 'Penyimpanan',   ok: true },
      { name: 'Layanan Email', ok: false },
    ]
  } catch (err) {
    systemStatus.value = [
      { name: 'API Server',    ok: false },
      { name: 'Database',      ok: false },
      { name: 'Layanan AI',    ok: false },
      { name: 'Penyimpanan',   ok: true },
      { name: 'Layanan Email', ok: false },
    ]
  }
}

onMounted(() => {
  checkHealth()
  // Check health every 30 seconds
  setInterval(checkHealth, 30000)
})
</script>

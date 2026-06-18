<template>
  <div class="card">
    <div class="flex items-center justify-between mb-5">
      <div>
        <h3 class="text-base font-semibold text-white">Aktivitas Terkini</h3>
        <p class="text-xs text-gray-500 mt-0.5">24 jam terakhir di semua modul</p>
      </div>
      <button class="btn-ghost text-xs">Lihat semua</button>
    </div>

    <div class="space-y-1">
      <div
        v-for="item in activities"
        :key="item.id"
        class="flex items-center gap-4 px-3 py-3 rounded-lg table-row-hover group cursor-default"
      >
        <!-- Status icon -->
        <div class="shrink-0 flex items-center justify-center w-8 h-8 rounded-full"
          :class="{
            'bg-emerald-500/15': item.status === 'success',
            'bg-amber-500/15':   item.status === 'pending',
            'bg-red-500/15':     item.status === 'failed',
          }"
        >
          <CheckCircle v-if="item.status === 'success'" :size="15" class="text-emerald-400" />
          <Clock       v-else-if="item.status === 'pending'" :size="15" class="text-amber-400" />
          <XCircle     v-else :size="15" class="text-red-400" />
        </div>

        <!-- Content -->
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2">
            <span class="text-sm font-medium text-gray-200 truncate">{{ item.user }}</span>
            <span class="badge badge-neutral">{{ item.module }}</span>
          </div>
          <p class="text-xs text-gray-500 mt-0.5 truncate">{{ item.action }}</p>
        </div>

        <!-- Time -->
        <span class="text-xs text-gray-600 shrink-0 whitespace-nowrap">{{ item.timestamp }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CheckCircle, Clock, XCircle } from 'lucide-vue-next'
import type { ActivityItem } from '@/types/dashboard'

const activities: ActivityItem[] = [
  { id: '1', user: 'Sarah Chen',    action: 'Membuat PO-2024-0892 untuk Perlengkapan Kantor',       module: 'Pembelian',  timestamp: '2 mnt lalu',  status: 'success' },
  { id: '2', user: 'James Rivera',  action: 'Meminta persetujuan Invoice #INV-7731',                module: 'Akuntansi',  timestamp: '8 mnt lalu',  status: 'pending' },
  { id: '3', user: 'Maria Santos',  action: 'Memperbarui stok inventaris SKU-A1042',                module: 'Inventaris', timestamp: '15 mnt lalu', status: 'success' },
  { id: '4', user: 'David Park',    action: 'SO-0341 berhasil diposting',                           module: 'Penjualan',  timestamp: '22 mnt lalu', status: 'success' },
  { id: '5', user: 'Emma Wilson',   action: 'Work Order WO-0099 gagal pemeriksaan material',        module: 'Produksi',   timestamp: '34 mnt lalu', status: 'failed'  },
  { id: '6', user: 'Carlos Mendez', action: 'Pembaruan data master: Vendor VEND-0012 diubah',      module: 'Data Master',timestamp: '41 mnt lalu', status: 'success' },
  { id: '7', user: 'Aisha Johnson', action: 'Jurnal JE-20240612 diajukan untuk review',             module: 'Akuntansi',  timestamp: '1 jam lalu',  status: 'pending' },
]
</script>

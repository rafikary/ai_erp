<template>
  <div class="card">
    <div class="flex items-center justify-between mb-5">
      <div>
        <h3 class="text-base font-semibold text-white">Antrean Persetujuan</h3>
        <p class="text-xs text-gray-500 mt-0.5">{{ approvals.length }} item menunggu tindakan Anda</p>
      </div>
      <router-link to="/approvals" class="btn-primary text-xs py-1.5">
        <CheckSquare :size="13" />
        Lihat Antrean
      </router-link>
    </div>

    <div class="space-y-2">
      <div
        v-for="item in approvals"
        :key="item.id"
        class="flex items-center gap-3 p-3 bg-surface-100/50 rounded-lg border border-surface-200/50 hover:border-brand-500/30 transition-all duration-200 cursor-pointer group"
      >
        <!-- Priority indicator bar -->
        <div
          class="w-1 h-10 rounded-full shrink-0"
          :class="{
            'bg-red-500':    item.priority === 'high',
            'bg-amber-500':  item.priority === 'medium',
            'bg-brand-500':  item.priority === 'low',
          }"
        />

        <!-- Content -->
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-sm font-medium text-gray-200 truncate">{{ item.title }}</span>
            <span class="badge" :class="{
              'badge-danger':  item.priority === 'high',
              'badge-warning': item.priority === 'medium',
              'badge-info':    item.priority === 'low',
            }">{{ priorityLabel(item.priority) }}</span>
          </div>
          <div class="flex items-center gap-2 mt-1">
            <span class="text-xs text-gray-500">{{ item.requester }}</span>
            <span class="text-gray-600">·</span>
            <span class="badge badge-neutral">{{ item.module }}</span>
            <template v-if="item.amount">
              <span class="text-gray-600">·</span>
              <span class="text-xs text-emerald-400 font-medium">{{ formatCurrency(item.amount) }}</span>
            </template>
          </div>
        </div>

        <!-- Action buttons (hover) -->
        <div class="flex gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
          <button class="flex items-center justify-center w-7 h-7 bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-400 rounded-lg transition-all" title="Setujui">
            <Check :size="13" />
          </button>
          <button class="flex items-center justify-center w-7 h-7 bg-red-500/15 hover:bg-red-500/30 text-red-400 rounded-lg transition-all" title="Tolak">
            <X :size="13" />
          </button>
        </div>

        <!-- Time -->
        <span class="text-xs text-gray-600 shrink-0 group-hover:hidden whitespace-nowrap">{{ item.submittedAt }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CheckSquare, Check, X } from 'lucide-vue-next'
import type { ApprovalItem } from '@/types/dashboard'

const approvals: ApprovalItem[] = [
  { id: '1', title: 'Persetujuan PO-2024-0891',        requester: 'Sarah Chen',   module: 'Pembelian',  amount: 15400000,  submittedAt: '5 mnt lalu',  priority: 'high'   },
  { id: '2', title: 'Permohonan Lembur – Minggu 2',    requester: 'Tim HR',       module: 'Admin',      amount: undefined, submittedAt: '12 mnt lalu', priority: 'medium' },
  { id: '3', title: 'Pembayaran INV-7730',             requester: 'James Rivera', module: 'Akuntansi',  amount: 8750000,   submittedAt: '30 mnt lalu', priority: 'high'   },
  { id: '4', title: 'Vendor Baru: PT Sinar Jaya',      requester: 'Pengadaan',    module: 'Data Master',amount: undefined, submittedAt: '1 jam lalu',  priority: 'low'    },
  { id: '5', title: 'Anggaran Produksi Q3 2024',       requester: 'David Park',   module: 'Produksi',   amount: 120000000, submittedAt: '2 jam lalu',  priority: 'medium' },
]

function priorityLabel(p: string) {
  return p === 'high' ? 'Mendesak' : p === 'medium' ? 'Sedang' : 'Rendah'
}

// Format: Rp 15,4 Juta | Rp 120 Juta | Rp 1,2 Miliar
// Indonesia: Juta = 1.000.000 | Miliar = 1.000.000.000
function formatCurrency(amount: number): string {
  if (amount >= 1_000_000_000) {
    const val = amount / 1_000_000_000
    return `Rp ${val % 1 === 0 ? val.toFixed(0) : val.toFixed(2)} Miliar`
  }
  if (amount >= 1_000_000) {
    const val = amount / 1_000_000
    return `Rp ${val % 1 === 0 ? val.toFixed(0) : val.toFixed(1)} Juta`
  }
  return `Rp ${amount.toLocaleString('id-ID')}`
}
</script>

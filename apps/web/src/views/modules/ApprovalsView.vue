<template>
  <div class="space-y-6 animate-fade-in pb-12">
    <!-- Header -->
    <div class="flex items-center justify-between flex-wrap gap-4">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-xl flex items-center justify-center shadow-glow"
          style="background: linear-gradient(135deg, #14b8a6, #0d9488)">
          <CheckSquare :size="24" class="text-white" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-white">Pusat Persetujuan</h1>
          <p class="text-gray-500 text-sm mt-0.5">
            PT Kusuma Sarana Pangan — Tinjau, setujui, atau tolak dokumen dari semua modul.
          </p>
        </div>
      </div>
      <div class="flex items-center gap-3 bg-surface-50 border border-surface-200 rounded-lg p-2 px-3">
        <div class="w-2.5 h-2.5 rounded-full" :class="totalPending > 0 ? 'bg-amber-500 animate-pulse-slow' : 'bg-teal-500'"></div>
        <div class="text-xs">
          <span class="text-gray-400">Menunggu: </span>
          <span class="font-semibold" :class="totalPending > 0 ? 'text-amber-400' : 'text-teal-400'">{{ totalPending }}</span>
        </div>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="card hover:border-teal-500/20 transition-all duration-300 cursor-pointer" @click="activeFilter = 'all'">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Total Tertunda</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold" :class="totalPending > 0 ? 'text-amber-400' : 'text-white'">{{ totalPending }}</p>
          <span class="text-xs text-gray-500">dokumen</span>
        </div>
      </div>
      <div class="card hover:border-teal-500/20 transition-all duration-300 cursor-pointer" @click="activeFilter = 'po'">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Purchase Order</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold" :class="pendingPO.length > 0 ? 'text-amber-400' : 'text-white'">{{ pendingPO.length }}</p>
          <span class="text-xs text-sky-400">PO</span>
        </div>
      </div>
      <div class="card hover:border-teal-500/20 transition-all duration-300 cursor-pointer" @click="activeFilter = 'so'">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Sales Order</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold" :class="pendingSO.length > 0 ? 'text-amber-400' : 'text-white'">{{ pendingSO.length }}</p>
          <span class="text-xs text-amber-400">SO</span>
        </div>
      </div>
      <div class="card hover:border-teal-500/20 transition-all duration-300 cursor-pointer" @click="activeFilter = 'inventory'">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Inventaris (SA/TF)</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold" :class="(pendingSA.length + pendingTF.length) > 0 ? 'text-amber-400' : 'text-white'">{{ pendingSA.length + pendingTF.length }}</p>
          <span class="text-xs text-emerald-400">dokumen</span>
        </div>
      </div>
    </div>

    <!-- Filter Tabs -->
    <div class="flex border-b border-surface-200 overflow-x-auto gap-1 scrollbar-none">
      <button v-for="f in filters" :key="f.id" @click="activeFilter = f.id"
        class="px-4 py-3 text-sm font-medium transition-all border-b-2 whitespace-nowrap flex items-center gap-2"
        :class="activeFilter === f.id
          ? 'border-teal-500 text-teal-400 bg-teal-500/5'
          : 'border-transparent text-gray-400 hover:text-white hover:bg-surface-50'">
        <component :is="f.icon" :size="16" />{{ f.label }}
        <span v-if="f.count > 0" class="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-surface">{{ f.count }}</span>
      </button>
    </div>

    <!-- Empty State -->
    <div v-if="visibleItems.length === 0" class="card flex flex-col items-center justify-center py-16 text-center space-y-3">
      <div class="w-16 h-16 rounded-2xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center">
        <CheckCircle :size="28" class="text-teal-400" />
      </div>
      <h3 class="text-white font-semibold">Semua Dokumen Sudah Diproses!</h3>
      <p class="text-gray-500 text-sm max-w-xs">Tidak ada dokumen yang menunggu persetujuan untuk kategori ini.</p>
    </div>

    <!-- Approval Table -->
    <div v-else class="card space-y-4">
      <h3 class="text-base font-semibold text-white flex items-center gap-2">
        <Clock :size="18" class="text-amber-400" />
        Dokumen Menunggu Persetujuan ({{ visibleItems.length }})
      </h3>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead><tr class="border-b border-surface-200 text-gray-500 text-xs">
            <th class="pb-3">No. Dokumen</th>
            <th class="pb-3">Jenis</th>
            <th class="pb-3">Tanggal Pengajuan</th>
            <th class="pb-3">Pihak Terkait</th>
            <th class="pb-3 text-right">Nilai / Keterangan</th>
            <th class="pb-3">Detail</th>
            <th class="pb-3 text-center">Tindakan</th>
          </tr></thead>
          <tbody class="divide-y divide-surface-200/50">
            <tr v-for="item in visibleItems" :key="item.id" class="table-row-hover">
              <td class="py-4 font-mono text-xs text-white font-bold">{{ item.id }}</td>
              <td class="py-4">
                <span class="px-2 py-1 rounded-full text-[10px] font-bold" :class="item.typeBadge">{{ item.type }}</span>
              </td>
              <td class="py-4 text-gray-400 text-xs">{{ item.date }}</td>
              <td class="py-4 text-gray-200 text-xs font-medium">{{ item.party }}</td>
              <td class="py-4 text-right">
                <span v-if="item.amount" class="font-mono text-xs text-emerald-400 font-bold">Rp {{ item.amount.toLocaleString('id-ID') }}</span>
                <span v-else class="text-xs text-gray-400 max-w-[150px] block truncate text-right" :title="item.description">{{ item.description }}</span>
              </td>
              <td class="py-4 text-gray-400 text-xs max-w-[180px] truncate" :title="item.notes">{{ item.notes || '—' }}</td>
              <td class="py-4 text-center">
                <button @click="openApproval(item)" class="btn-primary text-xs py-1.5 px-4 bg-teal-700 hover:bg-teal-600">
                  Review & Setujui
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Audit Log (Recently Processed) -->
    <div class="card space-y-4">
      <h3 class="text-sm font-semibold text-white flex items-center gap-2">
        <History :size="16" class="text-gray-400" /> Log Persetujuan Terbaru
      </h3>
      <div class="space-y-3">
        <div v-for="log in auditLog" :key="log.id" class="flex items-center gap-4 p-3 rounded-lg bg-surface-100/20 border border-surface-200/50">
          <div class="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
            :class="log.action === 'Approved' ? 'bg-emerald-500/20' : log.action === 'Rejected' ? 'bg-red-500/20' : 'bg-amber-500/20'">
            <CheckCircle v-if="log.action === 'Approved'" :size="16" class="text-emerald-400" />
            <XCircle v-else-if="log.action === 'Rejected'" :size="16" class="text-red-400" />
            <RotateCcw v-else :size="16" class="text-amber-400" />
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="text-white text-xs font-semibold font-mono">{{ log.docId }}</span>
              <span class="text-xs px-2 py-0.5 rounded-full font-medium"
                :class="log.action === 'Approved' ? 'bg-emerald-500/15 text-emerald-400' : log.action === 'Rejected' ? 'bg-red-500/15 text-red-400' : 'bg-amber-500/15 text-amber-400'">
                {{ log.action }}
              </span>
              <span class="text-gray-500 text-xs">oleh {{ log.by }}</span>
            </div>
            <p class="text-gray-500 text-[10px] mt-0.5">{{ log.time }}</p>
          </div>
          <p v-if="log.comment" class="text-gray-400 text-xs max-w-[180px] truncate" :title="log.comment">{{ log.comment }}</p>
        </div>
      </div>
    </div>

    <!-- Approval Review Modal -->
    <div v-if="approvalModal.open" class="fixed inset-0 bg-surface/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto" @click.self="approvalModal.open = false">
      <div class="bg-surface-50 border border-teal-500/30 w-full max-w-lg rounded-xl p-6 shadow-2xl animate-fade-in">
        <div class="flex items-center justify-between border-b border-surface-200 pb-4 mb-5">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <CheckSquare :size="18" class="text-teal-400" /> Review Dokumen
          </h3>
          <button @click="approvalModal.open = false" class="text-gray-500 hover:text-white">✕</button>
        </div>

        <div v-if="approvalModal.item" class="space-y-4">
          <!-- Doc Summary -->
          <div class="bg-surface-100/20 p-4 rounded-lg space-y-3">
            <div class="flex items-center gap-3">
              <span class="px-2 py-1 rounded-full text-xs font-bold" :class="approvalModal.item.typeBadge">{{ approvalModal.item.type }}</span>
              <span class="font-mono text-white font-bold">{{ approvalModal.item.id }}</span>
            </div>
            <div class="grid grid-cols-2 gap-3 text-sm">
              <div><p class="text-xs text-gray-500">Pihak Terkait</p><p class="text-white mt-0.5">{{ approvalModal.item.party }}</p></div>
              <div><p class="text-xs text-gray-500">Tanggal</p><p class="text-gray-200 mt-0.5">{{ approvalModal.item.date }}</p></div>
              <div v-if="approvalModal.item.amount">
                <p class="text-xs text-gray-500">Nilai</p>
                <p class="text-emerald-400 font-bold mt-0.5">Rp {{ approvalModal.item.amount.toLocaleString('id-ID') }}</p>
              </div>
              <div v-if="approvalModal.item.description">
                <p class="text-xs text-gray-500">Keterangan</p>
                <p class="text-gray-300 text-xs mt-0.5">{{ approvalModal.item.description }}</p>
              </div>
            </div>
            <div v-if="approvalModal.item.notes" class="text-xs text-gray-400 border-t border-surface-200 pt-2">
              {{ approvalModal.item.notes }}
            </div>
          </div>

          <!-- Approver input -->
          <div>
            <label class="block text-xs text-gray-400 mb-1.5 font-semibold">Disetujui Oleh *</label>
            <select v-model="approverName" class="input-field">
              <option value="">-- Pilih Approver --</option>
              <option>Ridho A. Bimantara (Manager Gudang)</option>
              <option>Siti Rahmawati (Accounting Manager)</option>
              <option>Henry Rosandy (Supervisor Produksi)</option>
              <option>Direktur Operasional</option>
            </select>
          </div>
          <div>
            <label class="block text-xs text-gray-400 mb-1.5 font-semibold">Komentar / Alasan (opsional)</label>
            <textarea v-model="approvalComment" class="input-field resize-none" rows="3"
              placeholder="Tuliskan 'revisi' atau 'perbaiki' untuk mengembalikan ke drafter..." />
          </div>

          <div class="flex gap-3 pt-2">
            <button @click="approvalModal.open = false" class="btn-secondary flex-1 text-sm py-2.5">Batal</button>
            <button @click="doDecision(false)"
              class="flex-1 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2">
              <XCircle :size="14" /> Tolak
            </button>
            <button @click="doDecision(true)"
              class="flex-1 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2">
              <CheckCircle :size="14" /> Setujui
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Toast -->
    <transition name="toast">
      <div v-if="toast" class="fixed bottom-6 right-6 z-50 bg-teal-700 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 text-sm font-medium">
        <CheckCircle :size="18" />{{ toast }}
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import {
  CheckSquare, CheckCircle, XCircle, Clock, History, RotateCcw,
  ShoppingCart, TrendingUp, Package, FileText
} from 'lucide-vue-next'
import { usePurchasingStore } from '@/stores/purchasing'
import { useSalesStore } from '@/stores/sales'
import { useInventoryStore } from '@/stores/inventory'

const purchasing = usePurchasingStore()
const sales      = useSalesStore()
const inventory  = useInventoryStore()

// ── Pending Documents ─────────────────────────────────────────────────────────
const pendingPO = computed(() => purchasing.purchaseOrders.filter(p => p.status === 'In Approval'))
const pendingSO = computed(() => sales.salesOrders.filter(s => s.status === 'In Approval'))
const pendingSA = computed(() => inventory.stockAdjustments.filter(a => a.status === 'In Approval'))
const pendingTF = computed(() => inventory.transforms.filter(t => t.status === 'In Approval'))
const totalPending = computed(() => pendingPO.value.length + pendingSO.value.length + pendingSA.value.length + pendingTF.value.length)

// ── Unified Item Format ───────────────────────────────────────────────────────
interface ApprovalItem {
  id: string
  type: string
  typeBadge: string
  date: string
  party: string
  amount?: number
  description?: string
  notes?: string
  source: 'po' | 'so' | 'sa' | 'tf'
  rawId: string
}

const allPending = computed<ApprovalItem[]>(() => [
  ...pendingPO.value.map(p => ({
    id: p.id, type: 'Purchase Order', typeBadge: 'bg-sky-500/15 text-sky-400',
    date: p.date, party: p.vendorName,
    amount: p.details.reduce((s, d) => s + d.totalPrice, 0),
    notes: p.notes, source: 'po' as const, rawId: p.id
  })),
  ...pendingSO.value.map(s => ({
    id: s.id, type: 'Sales Order', typeBadge: 'bg-amber-500/15 text-amber-400',
    date: s.date, party: s.customerName,
    amount: s.details.reduce((sum, d) => sum + d.totalPrice, 0),
    notes: s.notes, source: 'so' as const, rawId: s.id
  })),
  ...pendingSA.value.map(a => ({
    id: a.id, type: 'Stock Adjustment', typeBadge: 'bg-emerald-500/15 text-emerald-400',
    date: a.date, party: a.warehouse,
    description: a.reason, notes: a.notes, source: 'sa' as const, rawId: a.id
  })),
  ...pendingTF.value.map(t => ({
    id: t.id, type: 'Transform Item', typeBadge: 'bg-purple-500/15 text-purple-400',
    date: t.date, party: t.warehouse,
    description: `${t.sourceName} (${t.sourceQty} ekor/kg) → ${t.details.length} produk`,
    source: 'tf' as const, rawId: t.id
  })),
])

// ── Filter ────────────────────────────────────────────────────────────────────
const activeFilter = ref('all')
const filters = computed(() => [
  { id: 'all',       label: 'Semua',         icon: CheckSquare, count: totalPending.value },
  { id: 'po',        label: 'Purchase Order', icon: ShoppingCart, count: pendingPO.value.length },
  { id: 'so',        label: 'Sales Order',    icon: TrendingUp,  count: pendingSO.value.length },
  { id: 'inventory', label: 'Inventaris',     icon: Package,     count: pendingSA.value.length + pendingTF.value.length },
])

const visibleItems = computed(() => {
  if (activeFilter.value === 'all') return allPending.value
  if (activeFilter.value === 'po')  return allPending.value.filter(i => i.source === 'po')
  if (activeFilter.value === 'so')  return allPending.value.filter(i => i.source === 'so')
  if (activeFilter.value === 'inventory') return allPending.value.filter(i => i.source === 'sa' || i.source === 'tf')
  return allPending.value
})

// ── Audit Log ─────────────────────────────────────────────────────────────────
interface AuditEntry { id: string; docId: string; action: string; by: string; time: string; comment?: string }
const auditLog = ref<AuditEntry[]>([
  { id: '1', docId: 'SA-202606-0001', action: 'Approved', by: 'Ridho A. Bimantara', time: '2026-06-10 17:30', comment: 'Sudah cocok dengan fisik.' },
  { id: '2', docId: 'TF-202606-0001', action: 'Approved', by: 'Henry Rosandy', time: '2026-06-12 15:00', comment: 'Formula produksi sesuai.' },
  { id: '3', docId: 'PO-202606-0001', action: 'Approved', by: 'Siti Rahmawati', time: '2026-06-08 11:00' },
])

// ── Approval Modal ────────────────────────────────────────────────────────────
const approvalModal  = reactive({ open: false, item: null as ApprovalItem | null })
const approvalComment = ref('')
const approverName    = ref('')

function openApproval(item: ApprovalItem) {
  approvalModal.item = item; approvalComment.value = ''; approverName.value = ''; approvalModal.open = true
}

function doDecision(approved: boolean) {
  if (!approvalModal.item) return
  if (!approverName.value) { showToast('Pilih approver terlebih dahulu!'); return }

  const item    = approvalModal.item
  const comment = approvalComment.value
  const action  = approved ? 'Approved' : (comment.includes('revisi') || comment.includes('perbaiki') ? 'Revised' : 'Rejected')

  // Dispatch to respective store
  if (item.source === 'po') purchasing.approvePO(item.rawId, approved, comment)
  else if (item.source === 'so') sales.approveSO(item.rawId, approved, comment)
  else if (item.source === 'sa') inventory.approveAdjustment(item.rawId, approved, comment)
  else if (item.source === 'tf') inventory.approveTransform(item.rawId, approved, comment)

  // Add to audit log
  auditLog.value.unshift({
    id: Date.now().toString(),
    docId: item.id,
    action,
    by: approverName.value.split(' (')[0],
    time: new Date().toISOString().replace('T', ' ').substring(0, 16),
    comment: comment || undefined,
  })

  approvalModal.open = false
  showToast(`Dokumen ${item.id} berhasil ${action === 'Approved' ? 'disetujui' : 'dikembalikan/ditolak'}!`)
}

// ── Toast ─────────────────────────────────────────────────────────────────────
const toast = ref('')
function showToast(msg: string) { toast.value = msg; setTimeout(() => toast.value = '', 3000) }
</script>

<style scoped>
.toast-enter-active, .toast-leave-active { transition: all 0.35s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(12px); }
</style>

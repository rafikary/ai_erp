<template>
  <div class="space-y-6 animate-fade-in pb-12">
    <!-- Header -->
    <div class="flex items-center justify-between flex-wrap gap-4">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-xl flex items-center justify-center shadow-glow"
          style="background: linear-gradient(135deg, #f97316, #ea580c)">
          <BarChart3 :size="24" class="text-white" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-white">Laporan & Analitik</h1>
          <p class="text-gray-500 text-sm mt-0.5">
            PT Kusuma Sarana Pangan — Dashboard laporan terintegrasi lintas semua modul operasional.
          </p>
        </div>
      </div>
      <div class="flex items-center gap-3">
        <select v-model="selectedPeriod" class="input-field text-xs py-2 w-40">
          <option value="month">Bulan Ini (Jun 2026)</option>
          <option value="quarter">Kuartal 2 2026</option>
          <option value="year">Tahun 2026</option>
        </select>
        <button class="btn-secondary text-xs py-2"><Download :size="13" /> Export PDF</button>
      </div>
    </div>

    <!-- KPI Summary Cards -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div v-for="kpi in kpiCards" :key="kpi.label" class="card hover:border-orange-500/20 transition-all duration-300">
        <div class="flex items-start justify-between">
          <div>
            <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">{{ kpi.label }}</p>
            <p class="text-xl font-bold mt-2" :class="kpi.color">{{ kpi.value }}</p>
          </div>
          <div class="w-9 h-9 rounded-lg flex items-center justify-center" :class="kpi.bgColor">
            <component :is="kpi.icon" :size="18" :class="kpi.color" />
          </div>
        </div>
        <div class="flex items-center gap-1 mt-2">
          <TrendingUp v-if="kpi.trend > 0" :size="12" class="text-emerald-400" />
          <TrendingDown v-else :size="12" class="text-red-400" />
          <span class="text-[10px]" :class="kpi.trend > 0 ? 'text-emerald-400' : 'text-red-400'">
            {{ kpi.trend > 0 ? '+' : '' }}{{ kpi.trend }}% vs bulan lalu
          </span>
        </div>
      </div>
    </div>

    <!-- Navigation Tabs -->
    <div class="flex border-b border-surface-200 overflow-x-auto gap-1 scrollbar-none">
      <button v-for="tab in tabs" :key="tab.id" @click="activeTab = tab.id"
        class="px-4 py-3 text-sm font-medium transition-all border-b-2 whitespace-nowrap flex items-center gap-2"
        :class="activeTab === tab.id
          ? 'border-orange-500 text-orange-400 bg-orange-500/5'
          : 'border-transparent text-gray-400 hover:text-white hover:bg-surface-50'">
        <component :is="tab.icon" :size="16" />{{ tab.label }}
      </button>
    </div>

    <!-- ── 1. LAPORAN STOK TAB ── -->
    <div v-if="activeTab === 'stock'" class="space-y-6">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="card lg:col-span-2 space-y-4">
          <h3 class="text-base font-semibold text-white">Status Stok per SKU</h3>
          <div class="overflow-x-auto">
            <table class="w-full text-sm text-left">
              <thead><tr class="border-b border-surface-200 text-gray-500 text-xs">
                <th class="pb-3">SKU / Nama</th><th class="pb-3">Tipe</th>
                <th class="pb-3 text-right">Stok Sistem</th><th class="pb-3 text-right">Min Stok</th>
                <th class="pb-3 text-right">Nilai Stok</th><th class="pb-3 text-center">Status</th>
              </tr></thead>
              <tbody class="divide-y divide-surface-200/50">
                <tr v-for="item in inventoryStore.items" :key="item.sku" class="table-row-hover">
                  <td class="py-3"><div class="text-white font-medium text-xs">{{ item.name }}</div><div class="text-gray-500 font-mono text-[10px]">{{ item.sku }}</div></td>
                  <td class="py-3 text-gray-400 text-xs">{{ item.type }}</td>
                  <td class="py-3 text-right font-mono font-bold text-xs" :class="item.stock <= item.minStock ? 'text-red-400' : 'text-emerald-400'">{{ item.stock }} {{ item.unit }}</td>
                  <td class="py-3 text-right font-mono text-xs text-gray-500">{{ item.minStock }} {{ item.unit }}</td>
                  <td class="py-3 text-right font-mono text-xs text-white">Rp {{ (item.stock * item.price).toLocaleString('id-ID') }}</td>
                  <td class="py-3 text-center">
                    <span v-if="item.stock <= item.minStock" class="badge badge-danger text-[10px]">Kritis</span>
                    <span v-else-if="item.stock <= item.minStock * 1.3" class="badge badge-warning text-[10px]">Rendah</span>
                    <span v-else class="badge badge-success text-[10px]">Aman</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="space-y-4">
          <div class="card space-y-4">
            <h3 class="text-sm font-semibold text-white">Ringkasan Nilai Inventaris</h3>
            <div class="space-y-3">
              <div v-for="cat in stockByCategory" :key="cat.name" class="space-y-1">
                <div class="flex justify-between text-xs">
                  <span class="text-gray-400">{{ cat.name }}</span>
                  <span class="text-white font-semibold">Rp {{ cat.value.toLocaleString('id-ID') }}</span>
                </div>
                <div class="h-1.5 bg-surface-200 rounded-full overflow-hidden">
                  <div class="h-full rounded-full transition-all" :class="cat.color" :style="`width:${cat.pct}%`"></div>
                </div>
              </div>
            </div>
            <div class="border-t border-surface-200 pt-3">
              <div class="flex justify-between">
                <span class="text-gray-400 text-xs">Total Nilai Inventaris</span>
                <span class="text-white font-bold">Rp {{ totalInventoryValue.toLocaleString('id-ID') }}</span>
              </div>
            </div>
          </div>
          <div class="card space-y-3">
            <h3 class="text-sm font-semibold text-white">Transaksi Stok Bulan Ini</h3>
            <div class="grid grid-cols-2 gap-3 text-xs">
              <div class="bg-surface-100/30 p-3 rounded-lg"><p class="text-gray-500">Stock Opname</p><p class="text-white font-bold text-lg mt-1">{{ inventoryStore.stockOpnames.length }}</p></div>
              <div class="bg-surface-100/30 p-3 rounded-lg"><p class="text-gray-500">Adjustment</p><p class="text-white font-bold text-lg mt-1">{{ inventoryStore.stockAdjustments.length }}</p></div>
              <div class="bg-surface-100/30 p-3 rounded-lg"><p class="text-gray-500">Transfer</p><p class="text-white font-bold text-lg mt-1">{{ inventoryStore.transfers.length }}</p></div>
              <div class="bg-surface-100/30 p-3 rounded-lg"><p class="text-gray-500">Transformasi</p><p class="text-white font-bold text-lg mt-1">{{ inventoryStore.transforms.length }}</p></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ── 2. LAPORAN PEMBELIAN TAB ── -->
    <div v-if="activeTab === 'purchase'" class="space-y-4">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="card space-y-4">
          <h3 class="text-base font-semibold text-white">Rekapitulasi Purchase Order</h3>
          <div class="space-y-3">
            <div v-for="stat in poStats" :key="stat.label" class="flex items-center justify-between p-3 rounded-lg bg-surface-100/20 border border-surface-200/50">
              <div class="flex items-center gap-3">
                <div class="w-2 h-2 rounded-full" :class="stat.dot"></div>
                <span class="text-gray-300 text-sm">{{ stat.label }}</span>
              </div>
              <div class="text-right">
                <span class="text-white font-bold text-sm">{{ stat.count }}</span>
                <span class="text-gray-500 text-xs ml-2">dokumen</span>
              </div>
            </div>
          </div>
        </div>
        <div class="card space-y-4">
          <h3 class="text-base font-semibold text-white">Top Vendor (by Volume PO)</h3>
          <div class="space-y-3">
            <div v-for="(vendor, idx) in topVendors" :key="vendor.name" class="space-y-1.5">
              <div class="flex items-center justify-between text-xs">
                <div class="flex items-center gap-2">
                  <span class="text-gray-500 w-4">{{ idx + 1 }}.</span>
                  <span class="text-white font-medium">{{ vendor.name }}</span>
                </div>
                <span class="text-emerald-400 font-mono font-semibold">Rp {{ vendor.total.toLocaleString('id-ID') }}</span>
              </div>
              <div class="h-1.5 bg-surface-200 rounded-full overflow-hidden">
                <div class="h-full bg-sky-500 rounded-full" :style="`width:${vendor.pct}%`"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="card space-y-4">
        <h3 class="text-base font-semibold text-white">Detail PO Bulan Ini</h3>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead><tr class="border-b border-surface-200 text-gray-500 text-xs">
              <th class="pb-3">No. PO</th><th class="pb-3">Vendor</th><th class="pb-3">Gudang</th>
              <th class="pb-3 text-right">Nilai PO</th><th class="pb-3 text-center">Status</th>
            </tr></thead>
            <tbody class="divide-y divide-surface-200/50">
              <tr v-for="po in purchasingStore.purchaseOrders" :key="po.id" class="table-row-hover">
                <td class="py-3 font-mono text-xs text-white font-medium">{{ po.id }}</td>
                <td class="py-3 text-gray-200 text-xs">{{ po.vendorName }}</td>
                <td class="py-3 text-gray-400 text-xs">{{ po.warehouse }}</td>
                <td class="py-3 text-right font-mono text-xs text-emerald-400 font-bold">Rp {{ po.details.reduce((s,d)=>s+d.totalPrice,0).toLocaleString('id-ID') }}</td>
                <td class="py-3 text-center"><span class="badge badge-neutral text-[10px]">{{ po.status }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- ── 3. LAPORAN PENJUALAN TAB ── -->
    <div v-if="activeTab === 'sales'" class="space-y-4">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="card space-y-4">
          <h3 class="text-base font-semibold text-white">Status Sales Order Bulan Ini</h3>
          <div class="space-y-3">
            <div v-for="stat in soStats" :key="stat.label" class="flex items-center justify-between p-3 rounded-lg bg-surface-100/20 border border-surface-200/50">
              <div class="flex items-center gap-3">
                <div class="w-2 h-2 rounded-full" :class="stat.dot"></div>
                <span class="text-gray-300 text-sm">{{ stat.label }}</span>
              </div>
              <div class="text-right">
                <span class="text-white font-bold text-sm">{{ stat.count }}</span>
                <span class="text-gray-500 text-xs ml-2">SO</span>
              </div>
            </div>
          </div>
        </div>
        <div class="card space-y-4">
          <h3 class="text-base font-semibold text-white">Top Pelanggan (by Revenue)</h3>
          <div class="space-y-3">
            <div v-for="(cust, idx) in topCustomers" :key="cust.name" class="space-y-1.5">
              <div class="flex items-center justify-between text-xs">
                <div class="flex items-center gap-2">
                  <span class="text-gray-500 w-4">{{ idx + 1 }}.</span>
                  <span class="text-white font-medium">{{ cust.name }}</span>
                </div>
                <span class="text-amber-400 font-mono font-semibold">Rp {{ cust.total.toLocaleString('id-ID') }}</span>
              </div>
              <div class="h-1.5 bg-surface-200 rounded-full overflow-hidden">
                <div class="h-full bg-amber-500 rounded-full" :style="`width:${cust.pct}%`"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="card space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-semibold text-white">Detail Sales Order</h3>
          <div class="text-xs text-gray-400">
            Total Revenue: <span class="text-emerald-400 font-bold">Rp {{ totalSalesRevenue.toLocaleString('id-ID') }}</span>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead><tr class="border-b border-surface-200 text-gray-500 text-xs">
              <th class="pb-3">No. SO</th><th class="pb-3">Pelanggan</th><th class="pb-3">Sales PIC</th>
              <th class="pb-3 text-right">Nilai SO</th><th class="pb-3 text-center">Status</th>
            </tr></thead>
            <tbody class="divide-y divide-surface-200/50">
              <tr v-for="so in salesStore.salesOrders" :key="so.id" class="table-row-hover">
                <td class="py-3 font-mono text-xs text-white font-medium">{{ so.id }}</td>
                <td class="py-3 text-gray-200 text-xs">{{ so.customerName }}</td>
                <td class="py-3 text-gray-400 text-xs">{{ so.salesPic }}</td>
                <td class="py-3 text-right font-mono text-xs text-emerald-400 font-bold">Rp {{ so.details.reduce((s,d)=>s+d.totalPrice,0).toLocaleString('id-ID') }}</td>
                <td class="py-3 text-center"><span class="badge badge-neutral text-[10px]">{{ so.status }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- ── 4. LAPORAN PRODUKSI TAB ── -->
    <div v-if="activeTab === 'production'" class="space-y-4">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="card space-y-4">
          <h3 class="text-sm font-semibold text-white">Status Work Order</h3>
          <div class="space-y-2.5">
            <div v-for="s in woStats" :key="s.label" class="flex items-center justify-between text-sm">
              <div class="flex items-center gap-2">
                <div class="w-2 h-2 rounded-full" :class="s.dot"></div>
                <span class="text-gray-400 text-xs">{{ s.label }}</span>
              </div>
              <span class="text-white font-bold text-sm">{{ s.count }}</span>
            </div>
          </div>
          <div class="border-t border-surface-200 pt-3">
            <p class="text-xs text-gray-500">Efisiensi Produksi</p>
            <p class="text-2xl font-bold text-emerald-400 mt-1">98%</p>
            <p class="text-xs text-gray-500 mt-0.5">Qty Aktual / Rencana</p>
          </div>
        </div>
        <div class="lg:col-span-2 card space-y-4">
          <h3 class="text-sm font-semibold text-white">Detail Work Order Bulan Ini</h3>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead><tr class="border-b border-surface-200 text-gray-500 font-semibold">
                <th class="pb-2.5">WO ID</th><th class="pb-2.5">Produk</th>
                <th class="pb-2.5 text-right">Rencana</th><th class="pb-2.5 text-right">Aktual</th>
                <th class="pb-2.5 text-right">Efisiensi</th><th class="pb-2.5 text-center">Status</th>
              </tr></thead>
              <tbody class="divide-y divide-surface-200/50">
                <tr v-for="wo in productionStore.workOrders" :key="wo.id" class="table-row-hover">
                  <td class="py-3 font-mono text-white font-medium">{{ wo.id }}</td>
                  <td class="py-3 text-gray-200">{{ wo.productName }}</td>
                  <td class="py-3 text-right font-mono text-gray-300">{{ wo.plannedQty }}</td>
                  <td class="py-3 text-right font-mono" :class="wo.status === 'Completed' ? 'text-emerald-400 font-bold' : 'text-gray-600'">
                    {{ wo.status === 'Completed' ? wo.actualQty : '—' }}
                  </td>
                  <td class="py-3 text-right text-xs">
                    <span v-if="wo.status === 'Completed'" class="font-bold" :class="(wo.actualQty/wo.plannedQty) >= 0.95 ? 'text-emerald-400' : 'text-amber-400'">
                      {{ Math.round(wo.actualQty/wo.plannedQty*100) }}%
                    </span>
                    <span v-else class="text-gray-600">—</span>
                  </td>
                  <td class="py-3 text-center"><span class="badge badge-neutral text-[10px]">{{ wo.status }}</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- ── 5. LAPORAN KEUANGAN TAB ── -->
    <div v-if="activeTab === 'finance'" class="space-y-4">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- P&L Summary -->
        <div class="card space-y-4">
          <h3 class="text-base font-semibold text-white">Laba Rugi Ringkas (MTD)</h3>
          <div class="space-y-2">
            <div class="flex justify-between items-center p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <span class="text-gray-300 text-sm font-medium">Pendapatan Penjualan</span>
              <span class="text-emerald-400 font-bold">Rp 4.820.000.000</span>
            </div>
            <div class="flex justify-between items-center p-3 rounded-lg bg-surface-100/20">
              <span class="text-gray-300 text-sm">Harga Pokok Produksi (HPP)</span>
              <span class="text-red-400 font-semibold">(Rp 3.250.000.000)</span>
            </div>
            <div class="flex justify-between items-center p-3 rounded-lg bg-surface-100/20 border border-surface-200">
              <span class="text-white text-sm font-bold">Laba Kotor</span>
              <span class="text-emerald-400 font-bold text-lg">Rp 1.570.000.000</span>
            </div>
            <div class="flex justify-between items-center p-3 rounded-lg bg-surface-100/20">
              <span class="text-gray-300 text-sm">Beban Operasional</span>
              <span class="text-amber-400 font-semibold">(Rp 420.000.000)</span>
            </div>
            <div class="flex justify-between items-center p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/30">
              <span class="text-white text-sm font-bold">Laba Bersih</span>
              <span class="text-emerald-400 font-bold text-xl">Rp 1.150.000.000</span>
            </div>
          </div>
          <div class="text-xs text-gray-500 text-right">Margin Laba Bersih: <span class="text-emerald-400 font-bold">23.9%</span></div>
        </div>

        <!-- Cash Flow -->
        <div class="card space-y-4">
          <h3 class="text-base font-semibold text-white">Arus Kas (Cash Flow MTD)</h3>
          <div class="space-y-3">
            <div class="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 space-y-2">
              <p class="text-xs font-semibold text-emerald-400 uppercase tracking-wide">Arus Masuk</p>
              <div class="flex justify-between text-sm"><span class="text-gray-300">Penerimaan Pelanggan</span><span class="text-emerald-400">+ Rp 3.850.000.000</span></div>
              <div class="flex justify-between text-sm"><span class="text-gray-300">Lain-lain</span><span class="text-emerald-400">+ Rp 45.000.000</span></div>
            </div>
            <div class="p-4 rounded-lg bg-red-500/10 border border-red-500/20 space-y-2">
              <p class="text-xs font-semibold text-red-400 uppercase tracking-wide">Arus Keluar</p>
              <div class="flex justify-between text-sm"><span class="text-gray-300">Pembayaran Vendor</span><span class="text-red-400">- Rp 2.100.000.000</span></div>
              <div class="flex justify-between text-sm"><span class="text-gray-300">Gaji & Operasional</span><span class="text-red-400">- Rp 380.000.000</span></div>
            </div>
            <div class="p-4 rounded-lg bg-surface-100/20 border border-surface-200 space-y-2">
              <div class="flex justify-between"><span class="text-gray-300 font-semibold">Net Cash Flow</span><span class="text-white font-bold text-lg">+ Rp 1.415.000.000</span></div>
            </div>
          </div>
        </div>
      </div>
      <!-- Balance Sheet Preview -->
      <div class="card space-y-4">
        <h3 class="text-base font-semibold text-white">Neraca Ringkas (per 15 Jun 2026)</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="space-y-2">
            <p class="text-xs font-semibold text-gray-400 uppercase">ASET</p>
            <div v-for="a in balanceAssets" :key="a.name" class="flex justify-between text-sm border-b border-surface-200/30 pb-1.5">
              <span class="text-gray-300">{{ a.name }}</span>
              <span class="font-mono font-medium text-white">Rp {{ a.value.toLocaleString('id-ID') }}</span>
            </div>
            <div class="flex justify-between font-bold text-sm pt-1">
              <span class="text-white">Total Aset</span>
              <span class="text-emerald-400">Rp {{ balanceAssets.reduce((s,a)=>s+a.value,0).toLocaleString('id-ID') }}</span>
            </div>
          </div>
          <div class="space-y-2">
            <p class="text-xs font-semibold text-gray-400 uppercase">KEWAJIBAN & EKUITAS</p>
            <div v-for="l in balanceLiabilities" :key="l.name" class="flex justify-between text-sm border-b border-surface-200/30 pb-1.5">
              <span class="text-gray-300">{{ l.name }}</span>
              <span class="font-mono font-medium text-white">Rp {{ l.value.toLocaleString('id-ID') }}</span>
            </div>
            <div class="flex justify-between font-bold text-sm pt-1">
              <span class="text-white">Total Kewajiban + Ekuitas</span>
              <span class="text-emerald-400">Rp {{ balanceLiabilities.reduce((s,l)=>s+l.value,0).toLocaleString('id-ID') }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  BarChart3, TrendingUp, TrendingDown, Download,
  Package, ShoppingCart, Factory, DollarSign, ClipboardList
} from 'lucide-vue-next'
import { useInventoryStore } from '@/stores/inventory'
import { usePurchasingStore } from '@/stores/purchasing'
import { useSalesStore } from '@/stores/sales'
import { useProductionStore } from '@/stores/production'

const inventoryStore  = useInventoryStore()
const purchasingStore = usePurchasingStore()
const salesStore      = useSalesStore()
const productionStore = useProductionStore()

const selectedPeriod = ref('month')
const activeTab      = ref('stock')

const tabs = [
  { id: 'stock',      label: 'Laporan Stok',       icon: Package      },
  { id: 'purchase',   label: 'Laporan Pembelian',   icon: ShoppingCart },
  { id: 'sales',      label: 'Laporan Penjualan',   icon: TrendingUp   },
  { id: 'production', label: 'Laporan Produksi',    icon: Factory      },
  { id: 'finance',    label: 'Laporan Keuangan',    icon: DollarSign   },
]

// ── KPI Cards ─────────────────────────────────────────────────────────────────
const kpiCards = [
  { label: 'Revenue MTD', value: 'Rp 4,82 M', color: 'text-emerald-400', bgColor: 'bg-emerald-500/15', icon: TrendingUp, trend: 12.3 },
  { label: 'Total Pembelian', value: 'Rp 2,1 M', color: 'text-sky-400', bgColor: 'bg-sky-500/15', icon: ShoppingCart, trend: -5.2 },
  { label: 'WO Selesai', value: '1 WO', color: 'text-orange-400', bgColor: 'bg-orange-500/15', icon: Factory, trend: 8.0 },
  { label: 'Laba Bersih MTD', value: 'Rp 1,15 M', color: 'text-purple-400', bgColor: 'bg-purple-500/15', icon: DollarSign, trend: 15.7 },
]

// ── Stock analysis ────────────────────────────────────────────────────────────
const totalInventoryValue = computed(() => inventoryStore.items.reduce((s, i) => s + i.stock * i.price, 0))
const stockByCategory = computed(() => {
  const cats = [...new Set(inventoryStore.items.map(i => i.type))]
  const maxVal = Math.max(...cats.map(c => inventoryStore.items.filter(i => i.type === c).reduce((s, i) => s + i.stock * i.price, 0)))
  return cats.map((c, idx) => {
    const val = inventoryStore.items.filter(i => i.type === c).reduce((s, i) => s + i.stock * i.price, 0)
    const colors = ['bg-emerald-500', 'bg-blue-500', 'bg-purple-500', 'bg-amber-500']
    return { name: c, value: val, pct: Math.round(val / maxVal * 100), color: colors[idx % colors.length] }
  })
})

// ── PO Stats ──────────────────────────────────────────────────────────────────
const poStats = computed(() => [
  { label: 'Draft', dot: 'bg-gray-500', count: purchasingStore.purchaseOrders.filter(p => p.status === 'Draft').length },
  { label: 'In Approval', dot: 'bg-amber-500', count: purchasingStore.purchaseOrders.filter(p => p.status === 'In Approval').length },
  { label: 'Approved', dot: 'bg-blue-500', count: purchasingStore.purchaseOrders.filter(p => p.status === 'Approved').length },
  { label: 'Delivered', dot: 'bg-emerald-500', count: purchasingStore.purchaseOrders.filter(p => p.status === 'Delivered').length },
])

const topVendors = computed(() => {
  const vendors: Record<string, number> = {}
  purchasingStore.purchaseOrders.forEach(po => {
    vendors[po.vendorName] = (vendors[po.vendorName] || 0) + po.details.reduce((s, d) => s + d.totalPrice, 0)
  })
  const list = Object.entries(vendors).map(([name, total]) => ({ name, total })).sort((a, b) => b.total - a.total).slice(0, 4)
  const max = list[0]?.total || 1
  return list.map(v => ({ ...v, pct: Math.round(v.total / max * 100) }))
})

// ── SO Stats ──────────────────────────────────────────────────────────────────
const soStats = computed(() => [
  { label: 'Draft', dot: 'bg-gray-500', count: salesStore.salesOrders.filter(s => s.status === 'Draft').length },
  { label: 'In Approval', dot: 'bg-amber-500', count: salesStore.salesOrders.filter(s => s.status === 'In Approval').length },
  { label: 'Approved', dot: 'bg-blue-500', count: salesStore.salesOrders.filter(s => s.status === 'Approved').length },
  { label: 'Delivered', dot: 'bg-emerald-500', count: salesStore.salesOrders.filter(s => s.status === 'Delivered').length },
])

const totalSalesRevenue = computed(() =>
  salesStore.salesOrders.reduce((s, so) => s + so.details.reduce((ss, d) => ss + d.totalPrice, 0), 0)
)

const topCustomers = computed(() => {
  const custs: Record<string, number> = {}
  salesStore.salesOrders.forEach(so => {
    custs[so.customerName] = (custs[so.customerName] || 0) + so.details.reduce((s, d) => s + d.totalPrice, 0)
  })
  const list = Object.entries(custs).map(([name, total]) => ({ name, total })).sort((a, b) => b.total - a.total).slice(0, 4)
  const max = list[0]?.total || 1
  return list.map(c => ({ ...c, pct: Math.round(c.total / max * 100) }))
})

// ── WO Stats ──────────────────────────────────────────────────────────────────
const woStats = computed(() => [
  { label: 'Draft', dot: 'bg-gray-500', count: productionStore.workOrders.filter(w => w.status === 'Draft').length },
  { label: 'Released', dot: 'bg-blue-500', count: productionStore.workOrders.filter(w => w.status === 'Released').length },
  { label: 'In Progress', dot: 'bg-amber-500', count: productionStore.workOrders.filter(w => w.status === 'In Progress').length },
  { label: 'Completed', dot: 'bg-emerald-500', count: productionStore.workOrders.filter(w => w.status === 'Completed').length },
])

// ── Balance Sheet ─────────────────────────────────────────────────────────────
const balanceAssets = [
  { name: 'Kas & Setara Kas', value: 8710000000 },
  { name: 'Piutang Usaha', value: 8949264 },
  { name: 'Persediaan Barang', value: totalInventoryValue.value },
  { name: 'Aset Tetap Bersih', value: 12500000000 },
]

const balanceLiabilities = [
  { name: 'Hutang Usaha', value: 11979000 },
  { name: 'Hutang Bank Jangka Pendek', value: 2000000000 },
  { name: 'Modal Disetor', value: 15000000000 },
  { name: 'Laba Ditahan', value: 4207970264 },
]
</script>

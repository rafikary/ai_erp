<template>
  <div class="space-y-6 animate-fade-in pb-12">
    <!-- Header -->
    <div class="flex items-center justify-between flex-wrap gap-4">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-xl flex items-center justify-center shadow-glow"
          style="background: linear-gradient(135deg, #ef4444, #dc2626)">
          <Factory :size="24" class="text-white" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-white">Produksi</h1>
          <p class="text-gray-500 text-sm mt-0.5">
            PT Kusuma Sarana Pangan — Work Order, Bill of Materials, Jadwal Produksi, dan Lantai Produksi.
          </p>
        </div>
      </div>
      <div class="flex items-center gap-3 bg-surface-50 border border-surface-200 rounded-lg p-2 px-3">
        <div class="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse-slow"></div>
        <div class="text-xs">
          <span class="text-gray-400">WO Berjalan: </span>
          <span class="text-red-400 font-semibold">{{ store.workOrders.filter(w => w.status === 'In Progress').length }}</span>
        </div>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="card hover:border-red-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Work Order Aktif</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold text-white">{{ store.workOrders.filter(w => ['Released','In Progress'].includes(w.status)).length }}</p>
          <span class="text-xs text-red-400">{{ store.workOrders.filter(w => w.status==='In Progress').length }} berjalan</span>
        </div>
      </div>
      <div class="card hover:border-red-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Selesai Bulan Ini</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold text-emerald-400">{{ store.workOrders.filter(w => w.status==='Completed').length }}</p>
          <span class="text-xs text-gray-500">WO</span>
        </div>
      </div>
      <div class="card hover:border-red-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Total BOM Aktif</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold text-white">{{ store.boms.filter(b => b.isActive).length }}</p>
          <span class="text-xs text-gray-500">formula</span>
        </div>
      </div>
      <div class="card hover:border-red-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Jadwal Hari Ini</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold text-white">{{ store.schedules.filter(s => s.date === today).length }}</p>
          <span class="text-xs text-gray-500">sesi produksi</span>
        </div>
      </div>
    </div>

    <!-- Tabs -->
    <div class="flex border-b border-surface-200 overflow-x-auto gap-1 scrollbar-none">
      <button v-for="tab in tabs" :key="tab.id" @click="activeTab = tab.id"
        class="px-4 py-3 text-sm font-medium transition-all border-b-2 whitespace-nowrap flex items-center gap-2"
        :class="activeTab === tab.id
          ? 'border-red-500 text-red-400 bg-red-500/5'
          : 'border-transparent text-gray-400 hover:text-white hover:bg-surface-50'">
        <component :is="tab.icon" :size="16" />{{ tab.label }}
      </button>
    </div>

    <!-- ── 1. WORK ORDER TAB ── -->
    <div v-if="activeTab === 'wo'" class="card space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-semibold text-white">Daftar Work Order</h3>
        <button @click="openWOModal" class="btn-primary text-xs py-1.5 px-3 bg-red-600 hover:bg-red-500">
          <Plus :size="13" /> Buat Work Order
        </button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead><tr class="border-b border-surface-200 text-gray-500 text-xs">
            <th class="pb-3">No. WO</th>
            <th class="pb-3">Produk</th>
            <th class="pb-3">BOM</th>
            <th class="pb-3 text-right">Qty Rencana</th>
            <th class="pb-3 text-right">Qty Aktual</th>
            <th class="pb-3">Jadwal Mulai</th>
            <th class="pb-3">Operator</th>
            <th class="pb-3 text-center">Status</th>
            <th class="pb-3 text-center">Aksi</th>
          </tr></thead>
          <tbody class="divide-y divide-surface-200/50">
            <tr v-for="wo in store.workOrders" :key="wo.id" class="table-row-hover">
              <td class="py-3.5 font-mono text-xs text-white font-medium">{{ wo.id }}</td>
              <td class="py-3.5 text-gray-200 text-xs font-medium">{{ wo.productName }}</td>
              <td class="py-3.5 text-red-400 font-mono text-xs">{{ wo.bomId }}</td>
              <td class="py-3.5 text-right font-mono text-xs text-gray-300">{{ wo.plannedQty }} {{ wo.outputUnit }}</td>
              <td class="py-3.5 text-right font-mono text-xs"
                :class="wo.status==='Completed' ? (wo.actualQty >= wo.plannedQty * 0.95 ? 'text-emerald-400' : 'text-amber-400') : 'text-gray-600'">
                {{ wo.status === 'Completed' ? `${wo.actualQty} ${wo.outputUnit}` : '—' }}
              </td>
              <td class="py-3.5 text-gray-400 text-xs">{{ wo.scheduledStart }}</td>
              <td class="py-3.5 text-gray-200 text-xs">{{ wo.operator }}</td>
              <td class="py-3.5 text-center"><WOStatusBadge :status="wo.status" /></td>
              <td class="py-3.5 text-center">
                <div class="flex items-center justify-center gap-2">
                  <button @click="viewWO(wo)" class="text-xs text-red-400 hover:text-red-300">Detail</button>
                  <button v-if="wo.status === 'Draft'"
                    @click="store.releaseWO(wo.id); showToast('WO berhasil di-release!')"
                    class="text-xs bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded border border-blue-500/20 font-medium">
                    Release
                  </button>
                  <button v-if="wo.status === 'Released'"
                    @click="store.startWO(wo.id); showToast('Produksi dimulai!')"
                    class="text-xs bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded border border-amber-500/20 font-medium">
                    Mulai
                  </button>
                  <button v-if="wo.status === 'In Progress'"
                    @click="openCompleteModal(wo)"
                    class="text-xs bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 font-medium">
                    Selesai
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ── 2. BOM TAB ── -->
    <div v-if="activeTab === 'bom'" class="space-y-4">
      <div v-for="bom in store.boms" :key="bom.id" class="card space-y-3">
        <div class="flex items-center justify-between">
          <div>
            <div class="flex items-center gap-3">
              <span class="text-white font-semibold">{{ bom.productName }}</span>
              <span class="badge badge-info text-[10px]">{{ bom.id }}</span>
              <span class="badge badge-neutral text-[10px]">{{ bom.version }}</span>
              <span v-if="bom.isActive" class="badge badge-success text-[10px]">Aktif</span>
            </div>
            <p class="text-gray-500 text-xs mt-1">Output: {{ bom.outputQty }} {{ bom.outputUnit }} dari {{ bom.components.length }} komponen</p>
          </div>
        </div>
        <div class="border border-surface-200 rounded-lg overflow-hidden">
          <table class="w-full text-xs">
            <thead><tr class="bg-surface-100 border-b border-surface-200 text-gray-500 font-semibold">
              <th class="p-2.5">Komponen (Input)</th><th class="p-2.5 text-right">Qty per Output Unit</th><th class="p-2.5">Satuan</th>
            </tr></thead>
            <tbody>
              <tr v-for="c in bom.components" :key="c.sku" class="border-b border-surface-200/50">
                <td class="p-2.5"><div class="text-white font-medium">{{ c.name }}</div><div class="text-gray-500 font-mono text-[10px]">{{ c.sku }}</div></td>
                <td class="p-2.5 text-right font-mono font-bold text-red-400">{{ c.qty }}</td>
                <td class="p-2.5 text-gray-400">{{ c.unit }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- ── 3. SCHEDULE TAB ── -->
    <div v-if="activeTab === 'schedule'" class="card space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-semibold text-white">Jadwal Produksi</h3>
        <button @click="openScheduleModal" class="btn-primary text-xs py-1.5 px-3 bg-red-600 hover:bg-red-500">
          <Plus :size="13" /> Tambah Jadwal
        </button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead><tr class="border-b border-surface-200 text-gray-500 text-xs">
            <th class="pb-3">ID Jadwal</th><th class="pb-3">Tanggal</th><th class="pb-3">Ref. WO</th>
            <th class="pb-3">Produk</th><th class="pb-3 text-right">Qty</th>
            <th class="pb-3 text-center">Shift</th><th class="pb-3">Line</th>
            <th class="pb-3">Operator</th><th class="pb-3 text-center">Status</th>
          </tr></thead>
          <tbody class="divide-y divide-surface-200/50">
            <tr v-for="s in store.schedules" :key="s.id" class="table-row-hover">
              <td class="py-3.5 font-mono text-xs text-white font-medium">{{ s.id }}</td>
              <td class="py-3.5 text-gray-400 text-xs">{{ s.date }}</td>
              <td class="py-3.5 text-red-400 font-mono text-xs">{{ s.woRef }}</td>
              <td class="py-3.5 text-gray-200 text-xs font-medium">{{ s.productName }}</td>
              <td class="py-3.5 text-right font-mono text-xs text-gray-300">{{ s.plannedQty }}</td>
              <td class="py-3.5 text-center">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold"
                  :class="{ 'bg-amber-500/15 text-amber-400': s.shift==='1', 'bg-blue-500/15 text-blue-400': s.shift==='2', 'bg-purple-500/15 text-purple-400': s.shift==='3' }">
                  Shift {{ s.shift }}
                </span>
              </td>
              <td class="py-3.5 text-gray-300 text-xs">{{ s.line }}</td>
              <td class="py-3.5 text-gray-200 text-xs">{{ s.operator }}</td>
              <td class="py-3.5 text-center">
                <span v-if="s.status==='Done'" class="badge badge-success text-[10px]">Selesai</span>
                <span v-else-if="s.status==='Running'" class="badge badge-warning text-[10px]">Berjalan</span>
                <span v-else-if="s.status==='Cancelled'" class="badge badge-danger text-[10px]">Dibatalkan</span>
                <span v-else class="badge badge-neutral text-[10px]">Terjadwal</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ── 4. FLOOR / LANTAI PRODUKSI TAB ── -->
    <div v-if="activeTab === 'floor'" class="space-y-4">
      <h3 class="text-base font-semibold text-white">Status Lantai Produksi Real-time</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <!-- Line A -->
        <div class="card space-y-3 border-l-4 border-emerald-500">
          <div class="flex items-center justify-between">
            <h4 class="font-semibold text-white">Line A — Pemotongan Karkas</h4>
            <span class="badge badge-success text-[10px]">Aktif</span>
          </div>
          <div class="space-y-2 text-xs">
            <div class="flex justify-between"><span class="text-gray-500">WO Aktif:</span><span class="text-white font-mono">WO-202606-0002</span></div>
            <div class="flex justify-between"><span class="text-gray-500">Produk:</span><span class="text-white">Dada Fillet (Boneless)</span></div>
            <div class="flex justify-between"><span class="text-gray-500">Operator:</span><span class="text-gray-200">Henry Rosandy</span></div>
            <div class="flex justify-between"><span class="text-gray-500">Kapasitas:</span><span class="text-emerald-400">200 kg / shift</span></div>
            <div class="flex justify-between"><span class="text-gray-500">Output Hari Ini:</span><span class="text-white font-bold">0 kg</span></div>
          </div>
          <div class="bg-surface-100 rounded-lg p-2">
            <div class="flex justify-between text-[10px] text-gray-500 mb-1.5">
              <span>Progres</span><span>0%</span>
            </div>
            <div class="h-2 bg-surface-200 rounded-full overflow-hidden">
              <div class="h-full bg-emerald-500 rounded-full transition-all" style="width: 0%"></div>
            </div>
          </div>
        </div>
        <!-- Line B -->
        <div class="card space-y-3 border-l-4 border-amber-500">
          <div class="flex items-center justify-between">
            <h4 class="font-semibold text-white">Line B — Packaging & Wrapping</h4>
            <span class="badge badge-warning text-[10px]">Standby</span>
          </div>
          <div class="space-y-2 text-xs">
            <div class="flex justify-between"><span class="text-gray-500">WO Aktif:</span><span class="text-gray-600">—</span></div>
            <div class="flex justify-between"><span class="text-gray-500">Kapasitas:</span><span class="text-amber-400">500 pcs / shift</span></div>
            <div class="flex justify-between"><span class="text-gray-500">Status Mesin:</span><span class="text-amber-400">Maintenance Mingguan</span></div>
          </div>
          <div class="bg-surface-100 rounded-lg p-2">
            <div class="flex justify-between text-[10px] text-gray-500 mb-1.5">
              <span>Utilisasi</span><span>0%</span>
            </div>
            <div class="h-2 bg-surface-200 rounded-full overflow-hidden">
              <div class="h-full bg-amber-500 rounded-full" style="width: 0%"></div>
            </div>
          </div>
        </div>
        <!-- Cold Storage Status -->
        <div class="card space-y-3 md:col-span-2">
          <h4 class="font-semibold text-white text-sm">Status Cold Storage</h4>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div v-for="cs in coldStorages" :key="cs.name" class="bg-surface-100/30 p-3 rounded-lg">
              <p class="text-gray-500 font-medium">{{ cs.name }}</p>
              <p class="text-lg font-bold mt-1" :class="cs.temp <= -18 ? 'text-blue-400' : 'text-amber-400'">{{ cs.temp }}°C</p>
              <p class="text-gray-400 mt-0.5">{{ cs.capacity }}% penuh</p>
              <div class="h-1.5 bg-surface-200 rounded-full mt-2 overflow-hidden">
                <div class="h-full rounded-full" :class="cs.capacity > 80 ? 'bg-red-500' : 'bg-blue-500'" :style="`width:${cs.capacity}%`"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ─────── MODALS ─────── -->

    <!-- Create WO Modal -->
    <div v-if="woModal.open" class="fixed inset-0 bg-surface/85 backdrop-blur-sm z-40 flex items-center justify-center p-4 overflow-y-auto" @click.self="woModal.open = false">
      <div class="bg-surface-50 border border-surface-200 w-full max-w-2xl rounded-xl p-6 shadow-2xl animate-fade-in my-8">
        <div class="flex items-center justify-between border-b border-surface-200 pb-4 mb-5">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <Factory :size="18" class="text-red-400" />
            {{ woModal.mode === 'view' ? `Detail WO: ${woModal.data?.id}` : 'Buat Work Order Baru' }}
          </h3>
          <button @click="woModal.open = false" class="text-gray-500 hover:text-white">✕</button>
        </div>
        <!-- View Mode -->
        <div v-if="woModal.mode === 'view' && woModal.data" class="space-y-4">
          <div class="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <div><p class="text-xs text-gray-500">Produk</p><p class="text-white font-semibold mt-1">{{ woModal.data.productName }}</p></div>
            <div><p class="text-xs text-gray-500">BOM</p><p class="text-red-400 font-mono mt-1">{{ woModal.data.bomId }}</p></div>
            <div><p class="text-xs text-gray-500">Status</p><div class="mt-1"><WOStatusBadge :status="woModal.data.status" /></div></div>
            <div><p class="text-xs text-gray-500">Qty Rencana</p><p class="text-white font-bold mt-1">{{ woModal.data.plannedQty }} {{ woModal.data.outputUnit }}</p></div>
            <div><p class="text-xs text-gray-500">Qty Aktual</p><p class="mt-1" :class="woModal.data.status==='Completed' ? 'text-emerald-400 font-bold' : 'text-gray-500'">{{ woModal.data.status==='Completed' ? `${woModal.data.actualQty} ${woModal.data.outputUnit}` : '—' }}</p></div>
            <div><p class="text-xs text-gray-500">Gudang Output</p><p class="text-gray-200 mt-1">{{ woModal.data.warehouse }}</p></div>
            <div><p class="text-xs text-gray-500">Jadwal Mulai</p><p class="text-gray-200 mt-1">{{ woModal.data.scheduledStart }}</p></div>
            <div><p class="text-xs text-gray-500">Operator</p><p class="text-gray-200 mt-1">{{ woModal.data.operator }}</p></div>
          </div>
          <div v-if="woModal.data.notes" class="bg-surface-100/30 p-3 rounded-lg text-xs text-gray-300">{{ woModal.data.notes }}</div>
        </div>
        <!-- Create Mode -->
        <div v-else-if="woModal.mode === 'create'" class="space-y-4">
          <div v-if="validErr" class="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg text-xs flex items-center gap-2">
            <AlertCircle :size="14" /><span>{{ validErr }}</span>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="form-label">Pilih BOM / Produk *</label>
              <select v-model="woForm.bomId" class="input-field" @change="fillWOFromBOM">
                <option value="">-- Pilih BOM --</option>
                <option v-for="b in store.boms.filter(b => b.isActive)" :key="b.id" :value="b.id">
                  {{ b.id }} — {{ b.productName }}
                </option>
              </select>
            </div>
            <div>
              <label class="form-label">Qty Rencana *</label>
              <input type="number" v-model.number="woForm.plannedQty" class="input-field" placeholder="0" />
            </div>
            <div>
              <label class="form-label">Gudang Output *</label>
              <select v-model="woForm.warehouse" class="input-field">
                <option>Gudang Cold Storage 1</option><option>Gudang Cold Storage 2</option><option>Gudang Transit</option>
              </select>
            </div>
            <div>
              <label class="form-label">Operator *</label>
              <select v-model="woForm.operator" class="input-field">
                <option value="">-- Pilih Operator --</option>
                <option>Henry Rosandy</option><option>Ridho A. Bimantara</option><option>Josef Boediarto</option>
              </select>
            </div>
            <div>
              <label class="form-label">Jadwal Mulai *</label>
              <input type="date" v-model="woForm.scheduledStart" class="input-field" />
            </div>
            <div>
              <label class="form-label">Jadwal Selesai *</label>
              <input type="date" v-model="woForm.scheduledEnd" class="input-field" />
            </div>
            <div class="md:col-span-2">
              <label class="form-label">Catatan</label>
              <input type="text" v-model="woForm.notes" class="input-field" placeholder="Keterangan WO" />
            </div>
          </div>
          <div v-if="selectedBOM" class="bg-surface-100/20 border border-red-500/20 rounded-lg p-4">
            <p class="text-xs font-semibold text-red-400 mb-2">Kebutuhan Material (Berdasarkan BOM)</p>
            <div class="space-y-1.5">
              <div v-for="c in selectedBOM.components" :key="c.sku" class="flex justify-between text-xs">
                <span class="text-gray-300">{{ c.name }}</span>
                <span class="font-mono font-bold text-red-400">{{ (c.qty * (woForm.plannedQty || 0)).toFixed(0) }} {{ c.unit }}</span>
              </div>
            </div>
          </div>
          <div class="flex gap-3 pt-3 border-t border-surface-200 justify-end">
            <button @click="woModal.open = false" class="btn-secondary text-sm py-2 px-4">Batal</button>
            <button @click="saveWO" class="btn-primary text-sm py-2 px-5 bg-red-600 hover:bg-red-500">
              <CheckCircle :size="14" /> Buat WO
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Complete WO Modal -->
    <div v-if="completeModal.open" class="fixed inset-0 bg-surface/85 backdrop-blur-sm z-50 flex items-center justify-center p-4" @click.self="completeModal.open = false">
      <div class="bg-surface-50 border border-emerald-500/30 w-full max-w-sm rounded-xl p-6 shadow-2xl animate-fade-in">
        <h3 class="font-bold text-white mb-4 flex items-center gap-2">
          <CheckCircle :size="18" class="text-emerald-400" /> Selesaikan WO: {{ completeModal.wo?.id }}
        </h3>
        <div class="mb-4">
          <label class="form-label">Qty Aktual Dihasilkan ({{ completeModal.wo?.outputUnit }}) *</label>
          <input type="number" v-model.number="actualQtyInput" class="input-field text-lg font-mono text-center" />
          <p class="text-xs text-gray-500 mt-1">Rencana: {{ completeModal.wo?.plannedQty }} {{ completeModal.wo?.outputUnit }}</p>
        </div>
        <div class="flex gap-3">
          <button @click="completeModal.open = false" class="btn-secondary flex-1 text-sm py-2">Batal</button>
          <button @click="doComplete" class="flex-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors">
            ✓ Konfirmasi Selesai
          </button>
        </div>
      </div>
    </div>

    <!-- Schedule Modal -->
    <div v-if="schedModal.open" class="fixed inset-0 bg-surface/85 backdrop-blur-sm z-40 flex items-center justify-center p-4" @click.self="schedModal.open = false">
      <div class="bg-surface-50 border border-surface-200 w-full max-w-lg rounded-xl p-6 shadow-2xl animate-fade-in">
        <div class="flex items-center justify-between border-b border-surface-200 pb-4 mb-5">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <CalendarDays :size="18" class="text-red-400" /> Tambah Jadwal Produksi
          </h3>
          <button @click="schedModal.open = false" class="text-gray-500 hover:text-white">✕</button>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="form-label">Referensi WO *</label>
            <select v-model="schedForm.woRef" class="input-field" @change="fillSchedFromWO">
              <option value="">-- Pilih WO --</option>
              <option v-for="wo in store.workOrders.filter(w => w.status === 'Released')" :key="wo.id" :value="wo.id">{{ wo.id }}</option>
            </select>
          </div>
          <div>
            <label class="form-label">Tanggal *</label>
            <input type="date" v-model="schedForm.date" class="input-field" />
          </div>
          <div>
            <label class="form-label">Shift *</label>
            <select v-model="schedForm.shift" class="input-field">
              <option value="1">Shift 1 (06:00–14:00)</option>
              <option value="2">Shift 2 (14:00–22:00)</option>
              <option value="3">Shift 3 (22:00–06:00)</option>
            </select>
          </div>
          <div>
            <label class="form-label">Line Produksi *</label>
            <select v-model="schedForm.line" class="input-field">
              <option>Line A</option><option>Line B</option>
            </select>
          </div>
          <div class="col-span-2">
            <label class="form-label">Operator *</label>
            <select v-model="schedForm.operator" class="input-field">
              <option>Henry Rosandy</option><option>Ridho A. Bimantara</option>
            </select>
          </div>
        </div>
        <div class="flex gap-3 mt-5 pt-4 border-t border-surface-200 justify-end">
          <button @click="schedModal.open = false" class="btn-secondary text-sm py-2 px-4">Batal</button>
          <button @click="saveSchedule" class="btn-primary text-sm py-2 px-5 bg-red-600 hover:bg-red-500">
            <CheckCircle :size="14" /> Simpan Jadwal
          </button>
        </div>
      </div>
    </div>

    <!-- Toast -->
    <transition name="toast">
      <div v-if="toast" class="fixed bottom-6 right-6 z-50 bg-red-700 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 text-sm font-medium">
        <CheckCircle :size="18" />{{ toast }}
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { Factory, Plus, CheckCircle, AlertCircle, CalendarDays, ClipboardList, Layers, LayoutGrid } from 'lucide-vue-next'
import { useProductionStore, type WorkOrder } from '@/stores/production'
import { defineComponent, h } from 'vue'

const store = useProductionStore()
const today = new Date().toISOString().split('T')[0]

const activeTab = ref('wo')
const tabs = [
  { id: 'wo',       label: 'Work Order',       icon: ClipboardList },
  { id: 'bom',      label: 'Bill of Materials', icon: Layers        },
  { id: 'schedule', label: 'Jadwal Produksi',   icon: CalendarDays  },
  { id: 'floor',    label: 'Lantai Produksi',   icon: LayoutGrid    },
]

const coldStorages = [
  { name: 'Cold Storage 1', temp: -20, capacity: 72 },
  { name: 'Cold Storage 2', temp: -19, capacity: 45 },
  { name: 'Freezer Transit', temp: -22, capacity: 30 },
  { name: 'Chiller Room', temp: 2, capacity: 88 },
]

const validErr = ref('')
const toast    = ref('')
function showToast(msg: string) { toast.value = msg; setTimeout(() => toast.value = '', 3000) }

// ── WO Modal ─────────────────────────────────────────────────────────────────
const woModal = reactive({ open: false, mode: 'create' as 'view' | 'create', data: null as WorkOrder | null })
const woForm  = reactive({ bomId: '', productName: '', plannedQty: 0, outputUnit: '', warehouse: 'Gudang Cold Storage 1', operator: '', scheduledStart: '', scheduledEnd: '', notes: '', details: [] as any[] })

const selectedBOM = computed(() => store.boms.find(b => b.id === woForm.bomId))

function openWOModal() { Object.assign(woForm, { bomId: '', productName: '', plannedQty: 0, outputUnit: '', warehouse: 'Gudang Cold Storage 1', operator: '', scheduledStart: '', scheduledEnd: '', notes: '' }); woModal.mode = 'create'; woModal.open = true; validErr.value = '' }
function viewWO(wo: WorkOrder) { woModal.data = wo; woModal.mode = 'view'; woModal.open = true }
function fillWOFromBOM() {
  const bom = store.boms.find(b => b.id === woForm.bomId)
  if (bom) { woForm.productName = bom.productName; woForm.outputUnit = bom.outputUnit }
}
function saveWO() {
  validErr.value = ''
  if (!woForm.bomId) { validErr.value = 'Pilih BOM terlebih dahulu.'; return }
  if (!woForm.plannedQty || woForm.plannedQty <= 0) { validErr.value = 'Qty rencana harus lebih dari 0.'; return }
  if (!woForm.scheduledStart) { validErr.value = 'Jadwal mulai wajib diisi.'; return }
  if (!woForm.operator) { validErr.value = 'Pilih operator.'; return }

  const bom = selectedBOM.value
  store.addWO({
    ...woForm,
    actualQty: 0,
    status: 'Draft',
    details: bom ? bom.components.map(c => ({ sku: c.sku, name: c.name, plannedQty: c.qty * woForm.plannedQty, actualQty: 0, unit: c.unit })) : [],
  })
  // Add schedule entry
  store.addSchedule({ date: woForm.scheduledStart, woRef: '', productName: woForm.productName, plannedQty: woForm.plannedQty, shift: '1', line: 'Line A', operator: woForm.operator, status: 'Scheduled' })
  woModal.open = false
  showToast('Work Order berhasil dibuat!')
}

// ── Complete Modal ────────────────────────────────────────────────────────────
const completeModal = reactive({ open: false, wo: null as WorkOrder | null })
const actualQtyInput = ref(0)
function openCompleteModal(wo: WorkOrder) { completeModal.wo = wo; actualQtyInput.value = wo.plannedQty; completeModal.open = true }
function doComplete() {
  if (!completeModal.wo) return
  store.completeWO(completeModal.wo.id, actualQtyInput.value)
  completeModal.open = false
  showToast('Work Order selesai!')
}

// ── Schedule Modal ────────────────────────────────────────────────────────────
const schedModal = reactive({ open: false })
const schedForm  = reactive({ woRef: '', date: '', productName: '', plannedQty: 0, shift: '1' as '1'|'2'|'3', line: 'Line A', operator: 'Henry Rosandy' })

function openScheduleModal() { Object.assign(schedForm, { woRef: '', date: today, productName: '', plannedQty: 0, shift: '1', line: 'Line A', operator: 'Henry Rosandy' }); schedModal.open = true }
function fillSchedFromWO() {
  const wo = store.workOrders.find(w => w.id === schedForm.woRef)
  if (wo) { schedForm.productName = wo.productName; schedForm.plannedQty = wo.plannedQty; schedForm.date = wo.scheduledStart }
}
function saveSchedule() {
  store.addSchedule({ ...schedForm, status: 'Scheduled' })
  schedModal.open = false
  showToast('Jadwal produksi berhasil ditambahkan!')
}

// ── Inline Component ──────────────────────────────────────────────────────────
const WOStatusBadge = defineComponent({
  props: { status: String },
  setup(props) {
    const map: Record<string, string> = {
      Draft: 'badge-neutral', Released: 'badge-info', 'In Progress': 'badge-warning',
      Completed: 'badge-success', Cancelled: 'badge-danger',
    }
    return () => h('span', { class: `badge ${map[props.status || ''] || 'badge-neutral'} text-[10px]` }, props.status)
  }
})
</script>

<style scoped>
.form-label { @apply block text-xs text-gray-400 mb-1.5 font-semibold; }
.toast-enter-active, .toast-leave-active { transition: all 0.35s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(12px); }
</style>

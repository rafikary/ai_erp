<template>
  <div class="space-y-6 animate-fade-in pb-12">
    <!-- Header -->
    <div class="flex items-center justify-between flex-wrap gap-4">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-xl flex items-center justify-center shadow-glow"
          style="background: linear-gradient(135deg, #f59e0b, #d97706)">
          <TrendingUp :size="24" class="text-white" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-white">Penjualan</h1>
          <p class="text-gray-500 text-sm mt-0.5">
            PT Kusuma Sarana Pangan — Sales Order, Surat Jalan, Invoice Pelanggan, dan Approval.
          </p>
        </div>
      </div>
      <div class="flex items-center gap-3 bg-surface-50 border border-surface-200 rounded-lg p-2 px-3">
        <div class="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse-slow"></div>
        <div class="text-xs">
          <span class="text-gray-400">SO Pending: </span>
          <span class="text-amber-400 font-semibold">{{ pendingSOCount }}</span>
        </div>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="card hover:border-amber-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Total SO Aktif</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold text-white">{{ store.salesOrders.filter(s => !['Draft','Invoiced'].includes(s.status)).length }}</p>
          <span class="text-xs text-amber-400">in process</span>
        </div>
      </div>
      <div class="card hover:border-amber-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Menunggu Approval</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold" :class="pendingSOCount > 0 ? 'text-amber-400' : 'text-white'">{{ pendingSOCount }}</p>
          <span class="text-xs text-gray-500">SO</span>
        </div>
      </div>
      <div class="card hover:border-amber-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Revenue MTD</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-lg font-bold text-emerald-400">Rp {{ revenueMTD.toLocaleString('id-ID') }}</p>
        </div>
      </div>
      <div class="card hover:border-amber-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Piutang Belum Lunas</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold text-white">{{ store.customerInvoices.filter(i => i.status !== 'Paid').length }}</p>
          <span class="text-xs text-gray-500">invoice</span>
        </div>
      </div>
    </div>

    <!-- Tabs -->
    <div class="flex border-b border-surface-200 overflow-x-auto gap-1 scrollbar-none">
      <button v-for="tab in tabs" :key="tab.id" @click="activeTab = tab.id"
        class="px-4 py-3 text-sm font-medium transition-all border-b-2 whitespace-nowrap flex items-center gap-2"
        :class="activeTab === tab.id
          ? 'border-amber-500 text-amber-400 bg-amber-500/5'
          : 'border-transparent text-gray-400 hover:text-white hover:bg-surface-50'">
        <component :is="tab.icon" :size="16" />{{ tab.label }}
        <span v-if="tab.id === 'approval' && pendingSOCount > 0"
          class="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-surface">{{ pendingSOCount }}</span>
      </button>
    </div>

    <!-- ── 1. SALES ORDER TAB ── -->
    <div v-if="activeTab === 'so'" class="card space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-semibold text-white">Daftar Sales Order (SO)</h3>
        <button @click="openSOModal" class="btn-primary text-xs py-1.5 px-3"><Plus :size="13" /> Buat SO Baru</button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead><tr class="border-b border-surface-200 text-gray-500 text-xs">
            <th class="pb-3">No. SO</th><th class="pb-3">Tanggal</th><th class="pb-3">Pelanggan</th>
            <th class="pb-3">Sales PIC</th><th class="pb-3">Tgl. Kirim</th>
            <th class="pb-3 text-right">Total Nilai</th><th class="pb-3 text-center">Status</th><th class="pb-3 text-center">Aksi</th>
          </tr></thead>
          <tbody class="divide-y divide-surface-200/50">
            <tr v-for="so in store.salesOrders" :key="so.id" class="table-row-hover">
              <td class="py-3.5 font-mono text-xs text-white font-medium">{{ so.id }}</td>
              <td class="py-3.5 text-gray-400 text-xs">{{ so.date }}</td>
              <td class="py-3.5 text-gray-200 text-xs font-medium">{{ so.customerName }}</td>
              <td class="py-3.5 text-gray-400 text-xs">{{ so.salesPic }}</td>
              <td class="py-3.5 text-gray-400 text-xs">{{ so.deliveryDate }}</td>
              <td class="py-3.5 text-right font-mono text-xs text-emerald-400 font-bold">
                Rp {{ soTotal(so).toLocaleString('id-ID') }}
              </td>
              <td class="py-3.5 text-center"><SOStatusBadge :status="so.status" /></td>
              <td class="py-3.5 text-center">
                <div class="flex items-center justify-center gap-2">
                  <button @click="viewSO(so)" class="text-xs text-amber-400 hover:text-amber-300">Detail</button>
                  <button v-if="so.status === 'Draft' || so.status === 'Revised'"
                    @click="store.sendSOApproval(so.id); showToast('SO dikirim untuk approval!')"
                    class="text-xs bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded border border-amber-500/20 font-medium">
                    Send Approval
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ── 2. DELIVERY ORDER TAB ── -->
    <div v-if="activeTab === 'do'" class="card space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-semibold text-white">Surat Jalan / Delivery Order</h3>
        <button @click="openDOModal" class="btn-primary text-xs py-1.5 px-3"><Plus :size="13" /> Buat Surat Jalan</button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead><tr class="border-b border-surface-200 text-gray-500 text-xs">
            <th class="pb-3">No. DO</th><th class="pb-3">Tanggal</th><th class="pb-3">Ref. SO</th>
            <th class="pb-3">Pelanggan</th><th class="pb-3">Driver</th>
            <th class="pb-3">Kendaraan</th><th class="pb-3 text-right">SKU</th>
            <th class="pb-3 text-center">Status</th><th class="pb-3 text-center">Aksi</th>
          </tr></thead>
          <tbody class="divide-y divide-surface-200/50">
            <tr v-for="d in store.deliveryOrders" :key="d.id" class="table-row-hover">
              <td class="py-3.5 font-mono text-xs text-white font-medium">{{ d.id }}</td>
              <td class="py-3.5 text-gray-400 text-xs">{{ d.date }}</td>
              <td class="py-3.5 text-amber-400 font-mono text-xs">{{ d.soRef }}</td>
              <td class="py-3.5 text-gray-200 text-xs">{{ d.customerName }}</td>
              <td class="py-3.5 text-gray-200 text-xs">{{ d.driver }}</td>
              <td class="py-3.5 text-gray-400 text-xs">{{ d.vehicle }}</td>
              <td class="py-3.5 text-right font-mono text-xs text-gray-200">{{ d.details.length }}</td>
              <td class="py-3.5 text-center">
                <span v-if="d.status==='Delivered'" class="badge badge-success text-[10px]">Terkirim</span>
                <span v-else-if="d.status==='Shipped'" class="badge badge-info text-[10px]">Dikirim</span>
                <span v-else class="badge badge-warning text-[10px]">Draft</span>
              </td>
              <td class="py-3.5 text-center">
                <div class="flex items-center justify-center gap-2">
                  <button v-if="d.status === 'Draft'"
                    @click="store.shipDO(d.id); showToast('Surat jalan dikirim!')"
                    class="text-xs bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded border border-blue-500/20 font-medium">
                    Kirim
                  </button>
                  <button v-if="d.status === 'Shipped'"
                    @click="store.deliverDO(d.id); showToast('Barang berhasil diterima pelanggan!')"
                    class="text-xs bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 font-medium">
                    Konfirmasi Terima
                  </button>
                  <span v-if="d.status === 'Delivered'" class="text-xs text-gray-600">—</span>
                </div>
              </td>
            </tr>
            <tr v-if="store.deliveryOrders.length === 0">
              <td colspan="9" class="py-10 text-center text-gray-500 text-sm">Belum ada surat jalan.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ── 3. CUSTOMER INVOICE TAB ── -->
    <div v-if="activeTab === 'invoice'" class="card space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-semibold text-white">Invoice ke Pelanggan</h3>
        <button @click="openInvModal" class="btn-primary text-xs py-1.5 px-3"><Plus :size="13" /> Buat Invoice</button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead><tr class="border-b border-surface-200 text-gray-500 text-xs">
            <th class="pb-3">No. Invoice</th><th class="pb-3">Tanggal</th><th class="pb-3">Jatuh Tempo</th>
            <th class="pb-3">Pelanggan</th><th class="pb-3">Ref. SO</th>
            <th class="pb-3 text-right">Total Tagihan</th><th class="pb-3 text-center">Status</th><th class="pb-3 text-center">Aksi</th>
          </tr></thead>
          <tbody class="divide-y divide-surface-200/50">
            <tr v-for="inv in store.customerInvoices" :key="inv.id" class="table-row-hover">
              <td class="py-3.5 font-mono text-xs text-white font-medium">{{ inv.id }}</td>
              <td class="py-3.5 text-gray-400 text-xs">{{ inv.date }}</td>
              <td class="py-3.5 text-xs" :class="isOverdue(inv.dueDate) && inv.status !== 'Paid' ? 'text-red-400 font-semibold' : 'text-gray-400'">
                {{ inv.dueDate }}
              </td>
              <td class="py-3.5 text-gray-200 text-xs">{{ inv.customerName }}</td>
              <td class="py-3.5 text-amber-400 font-mono text-xs">{{ inv.soRef }}</td>
              <td class="py-3.5 text-right font-mono text-sm text-white font-bold">Rp {{ inv.total.toLocaleString('id-ID') }}</td>
              <td class="py-3.5 text-center">
                <span v-if="inv.status==='Paid'" class="badge badge-success text-[10px]">Lunas</span>
                <span v-else-if="inv.status==='Sent'" class="badge badge-info text-[10px]">Terkirim</span>
                <span v-else-if="inv.status==='Overdue'" class="badge badge-danger text-[10px]">Jatuh Tempo</span>
                <span v-else class="badge badge-warning text-[10px]">Draft</span>
              </td>
              <td class="py-3.5 text-center">
                <button v-if="inv.status !== 'Paid'"
                  @click="store.payInvoice(inv.id); showToast('Invoice berhasil dibayar!')"
                  class="text-xs bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 font-medium">
                  Tandai Lunas
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ── 4. APPROVAL TAB ── -->
    <div v-if="activeTab === 'approval'" class="card space-y-4">
      <h3 class="text-base font-semibold text-white flex items-center gap-2">
        <CheckSquare :size="18" class="text-amber-400" /> Approval Sales Order Tertunda
      </h3>
      <div v-if="pendingSOCount === 0" class="flex flex-col items-center justify-center py-12 text-gray-500 space-y-2">
        <Inbox :size="32" class="text-gray-600" />
        <p class="text-sm">Tidak ada SO yang menunggu persetujuan.</p>
      </div>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead><tr class="border-b border-surface-200 text-gray-500 text-xs">
            <th class="pb-3">No. SO</th><th class="pb-3">Tanggal</th>
            <th class="pb-3">Pelanggan</th><th class="pb-3 text-right">Nilai SO</th>
            <th class="pb-3">Catatan</th><th class="pb-3 text-center">Tindakan</th>
          </tr></thead>
          <tbody class="divide-y divide-surface-200/50">
            <tr v-for="so in store.salesOrders.filter(s => s.status === 'In Approval')" :key="so.id" class="table-row-hover">
              <td class="py-3.5 font-mono text-xs text-white font-medium">{{ so.id }}</td>
              <td class="py-3.5 text-gray-400 text-xs">{{ so.date }}</td>
              <td class="py-3.5 text-gray-200 text-xs font-medium">{{ so.customerName }}</td>
              <td class="py-3.5 text-right font-mono text-xs text-emerald-400 font-bold">Rp {{ soTotal(so).toLocaleString('id-ID') }}</td>
              <td class="py-3.5 text-gray-300 text-xs max-w-[160px] truncate" :title="so.notes">{{ so.notes || '—' }}</td>
              <td class="py-3.5 text-center">
                <button @click="openSOApproval(so)" class="btn-primary text-xs py-1 px-3 bg-amber-600 hover:bg-amber-500">
                  Review & Setujui
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ─────── MODALS ─────── -->

    <!-- SO Detail / Create Modal -->
    <div v-if="soModal.open" class="fixed inset-0 bg-surface/85 backdrop-blur-sm z-40 flex items-center justify-center p-4 overflow-y-auto" @click.self="soModal.open = false">
      <div class="bg-surface-50 border border-surface-200 w-full max-w-3xl rounded-xl p-6 shadow-2xl animate-fade-in my-8">
        <div class="flex items-center justify-between border-b border-surface-200 pb-4 mb-5">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <TrendingUp :size="18" class="text-amber-400" />
            {{ soModal.mode === 'view' ? `Detail SO: ${soModal.data?.id}` : 'Buat Sales Order Baru' }}
          </h3>
          <button @click="soModal.open = false" class="text-gray-500 hover:text-white">✕</button>
        </div>
        <!-- View -->
        <div v-if="soModal.mode === 'view' && soModal.data" class="space-y-4">
          <div class="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <div><p class="text-xs text-gray-500">Pelanggan</p><p class="text-white font-semibold mt-1">{{ soModal.data.customerName }}</p></div>
            <div><p class="text-xs text-gray-500">Sales PIC</p><p class="text-gray-200 mt-1">{{ soModal.data.salesPic }}</p></div>
            <div><p class="text-xs text-gray-500">Status</p><div class="mt-1"><SOStatusBadge :status="soModal.data.status" /></div></div>
            <div><p class="text-xs text-gray-500">Tgl. Pengiriman</p><p class="text-gray-200 mt-1">{{ soModal.data.deliveryDate }}</p></div>
            <div><p class="text-xs text-gray-500">Alamat Kirim</p><p class="text-gray-400 text-xs mt-1">{{ soModal.data.deliveryAddress }}</p></div>
            <div><p class="text-xs text-gray-500">Total Nilai</p><p class="text-emerald-400 font-bold mt-1">Rp {{ soTotal(soModal.data).toLocaleString('id-ID') }}</p></div>
          </div>
          <div class="border border-surface-200 rounded-lg overflow-hidden">
            <div class="bg-surface-100 p-2.5 px-4 text-xs font-semibold text-gray-400 border-b border-surface-200">Detail Item SO</div>
            <table class="w-full text-xs">
              <thead><tr class="border-b border-surface-200 text-gray-500 font-semibold"><th class="p-2.5">SKU / Nama</th><th class="p-2.5 text-right">Qty</th><th class="p-2.5 text-right">Harga</th><th class="p-2.5 text-right">Disc</th><th class="p-2.5 text-right">Total</th></tr></thead>
              <tbody>
                <tr v-for="d in soModal.data.details" :key="d.sku" class="border-b border-surface-200/50">
                  <td class="p-2.5"><div class="text-white font-medium">{{ d.name }}</div><div class="text-gray-500 font-mono text-[10px]">{{ d.sku }}</div></td>
                  <td class="p-2.5 text-right font-mono text-gray-200">{{ d.qty }} {{ d.unit }}</td>
                  <td class="p-2.5 text-right font-mono text-gray-400">Rp {{ d.unitPrice.toLocaleString('id-ID') }}</td>
                  <td class="p-2.5 text-right text-amber-400">{{ d.discount }}%</td>
                  <td class="p-2.5 text-right font-mono font-bold text-emerald-400">Rp {{ d.totalPrice.toLocaleString('id-ID') }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <!-- Create -->
        <div v-else-if="soModal.mode === 'create'" class="space-y-4">
          <div v-if="validErr" class="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg text-xs flex items-center gap-2">
            <AlertCircle :size="14" /><span>{{ validErr }}</span>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="form-label">Pelanggan *</label>
              <select v-model="soForm.customerName" class="input-field" @change="fillSOCustomer">
                <option value="">-- Pilih Pelanggan --</option>
                <option v-for="c in customers" :key="c.id" :value="c.name">{{ c.name }}</option>
              </select>
            </div>
            <div>
              <label class="form-label">Sales PIC *</label>
              <select v-model="soForm.salesPic" class="input-field">
                <option value="">-- Pilih Sales --</option>
                <option>Lia Permatasari</option><option>Dodi Firmansyah</option>
              </select>
            </div>
            <div>
              <label class="form-label">Tanggal Pengiriman *</label>
              <input type="date" v-model="soForm.deliveryDate" class="input-field" />
            </div>
            <div>
              <label class="form-label">Alamat Pengiriman</label>
              <input type="text" v-model="soForm.deliveryAddress" class="input-field" />
            </div>
            <div class="md:col-span-2">
              <label class="form-label">Catatan</label>
              <input type="text" v-model="soForm.notes" class="input-field" />
            </div>
          </div>
          <div class="flex justify-end">
            <button @click="addSORow" class="btn-secondary text-xs py-1">+ Tambah Item</button>
          </div>
          <div v-if="soForm.details.length > 0" class="border border-surface-200 rounded-lg overflow-hidden">
            <table class="w-full text-xs">
              <thead><tr class="bg-surface-100 border-b border-surface-200 text-gray-500 font-semibold">
                <th class="p-2.5">Item</th><th class="p-2.5 text-center w-20">Qty</th>
                <th class="p-2.5 text-right w-32">Harga Jual</th><th class="p-2.5 text-right w-20">Disc %</th>
                <th class="p-2.5 text-right w-32">Total</th><th class="p-2.5 text-center w-10">Del</th>
              </tr></thead>
              <tbody class="divide-y divide-surface-200/50">
                <tr v-for="(row, i) in soForm.details" :key="i">
                  <td class="p-2">
                    <select v-model="row.sku" class="input-field text-xs py-1" @change="fillSORow(row)">
                      <option value="">-- Pilih Item --</option>
                      <option v-for="p in sellableProducts" :key="p.sku" :value="p.sku">{{ p.sku }} - {{ p.name }}</option>
                    </select>
                  </td>
                  <td class="p-2"><input type="number" v-model.number="row.qty" class="input-field text-xs py-1 text-center" @input="updateSORow(row)" /></td>
                  <td class="p-2"><input type="number" v-model.number="row.unitPrice" class="input-field text-xs py-1 text-right font-mono" @input="updateSORow(row)" /></td>
                  <td class="p-2"><input type="number" v-model.number="row.discount" min="0" max="100" class="input-field text-xs py-1 text-center" @input="updateSORow(row)" /></td>
                  <td class="p-2 text-right font-mono font-bold text-emerald-400">Rp {{ row.totalPrice.toLocaleString('id-ID') }}</td>
                  <td class="p-2 text-center"><button @click="soForm.details.splice(i,1)" class="text-red-400 hover:text-red-300 text-xs">✕</button></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="flex items-center justify-end gap-3 pt-3 border-t border-surface-200">
            <button @click="soModal.open = false" class="btn-secondary text-sm py-2 px-4">Batal</button>
            <button @click="saveSO('Draft')" class="btn-secondary text-sm py-2 px-4 border-amber-500/30 text-amber-400">Simpan Draft</button>
            <button @click="saveSO('In Approval')" class="btn-primary text-sm py-2 px-5">
              <Send :size="14" /> Submit Approval
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- SO Approval Modal -->
    <div v-if="soApprovalModal.open" class="fixed inset-0 bg-surface/85 backdrop-blur-sm z-50 flex items-center justify-center p-4" @click.self="soApprovalModal.open = false">
      <div class="bg-surface-50 border border-amber-500/30 w-full max-w-lg rounded-xl p-6 shadow-2xl animate-fade-in">
        <h3 class="text-base font-bold text-white mb-4 flex items-center gap-2">
          <CheckSquare :size="18" class="text-amber-400" /> Review SO: {{ soApprovalModal.so?.id }}
        </h3>
        <div class="bg-surface-100/30 p-4 rounded-lg text-sm space-y-2 mb-4">
          <div class="flex justify-between"><span class="text-gray-500">Pelanggan:</span><span class="text-white font-medium">{{ soApprovalModal.so?.customerName }}</span></div>
          <div class="flex justify-between"><span class="text-gray-500">Total Nilai:</span><span class="text-emerald-400 font-bold">Rp {{ soApprovalModal.so ? soTotal(soApprovalModal.so).toLocaleString('id-ID') : 0 }}</span></div>
          <div class="flex justify-between"><span class="text-gray-500">Tgl. Pengiriman:</span><span class="text-gray-200">{{ soApprovalModal.so?.deliveryDate }}</span></div>
        </div>
        <div class="mb-4">
          <label class="form-label">Komentar (opsional)</label>
          <textarea v-model="soApprovalComment" class="input-field resize-none" rows="2" placeholder="'revisi' atau 'perbaiki' untuk revisi..." />
        </div>
        <div class="flex gap-3">
          <button @click="soApprovalModal.open = false" class="btn-secondary flex-1 text-sm py-2">Batal</button>
          <button @click="doSOApproval(false)" class="flex-1 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition-colors">✕ Tolak</button>
          <button @click="doSOApproval(true)" class="flex-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors">✓ Setujui</button>
        </div>
      </div>
    </div>

    <!-- DO Modal -->
    <div v-if="doModal.open" class="fixed inset-0 bg-surface/85 backdrop-blur-sm z-40 flex items-center justify-center p-4 overflow-y-auto" @click.self="doModal.open = false">
      <div class="bg-surface-50 border border-surface-200 w-full max-w-2xl rounded-xl p-6 shadow-2xl animate-fade-in my-8">
        <div class="flex items-center justify-between border-b border-surface-200 pb-4 mb-5">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <Truck :size="18" class="text-amber-400" /> Buat Surat Jalan (Delivery Order)
          </h3>
          <button @click="doModal.open = false" class="text-gray-500 hover:text-white">✕</button>
        </div>
        <div v-if="validErr" class="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg mb-4 text-xs flex items-center gap-2">
          <AlertCircle :size="14" /><span>{{ validErr }}</span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="form-label">Referensi SO (Approved) *</label>
            <select v-model="doForm.soRef" class="input-field" @change="fillDOFromSO">
              <option value="">-- Pilih SO --</option>
              <option v-for="so in store.salesOrders.filter(s => s.status === 'Approved')" :key="so.id" :value="so.id">
                {{ so.id }} — {{ so.customerName }}
              </option>
            </select>
          </div>
          <div>
            <label class="form-label">Driver *</label>
            <input type="text" v-model="doForm.driver" class="input-field" placeholder="Nama driver" />
          </div>
          <div>
            <label class="form-label">Kendaraan *</label>
            <input type="text" v-model="doForm.vehicle" class="input-field" placeholder="Plat / Jenis kendaraan" />
          </div>
          <div>
            <label class="form-label">Alamat Pengiriman</label>
            <input type="text" v-model="doForm.deliveryAddress" class="input-field" />
          </div>
          <div class="md:col-span-2">
            <label class="form-label">Catatan</label>
            <input type="text" v-model="doForm.notes" class="input-field" />
          </div>
        </div>
        <div v-if="doForm.details.length > 0" class="mt-4 border border-surface-200 rounded-lg overflow-hidden">
          <div class="bg-surface-100 p-2.5 px-4 text-xs font-semibold text-gray-400 border-b border-surface-200">Verifikasi Qty Kirim</div>
          <table class="w-full text-xs">
            <thead><tr class="bg-surface-50 border-b border-surface-200 text-gray-500 font-semibold"><th class="p-2.5">Item</th><th class="p-2.5 text-right">Qty SO</th><th class="p-2.5 text-center w-28">Qty Kirim</th></tr></thead>
            <tbody>
              <tr v-for="d in doForm.details" :key="d.sku" class="border-b border-surface-200/50">
                <td class="p-2.5"><div class="text-white font-medium">{{ d.name }}</div><div class="text-gray-500 font-mono text-[10px]">{{ d.sku }}</div></td>
                <td class="p-2.5 text-right font-mono text-gray-300">{{ d.orderedQty }} {{ d.unit }}</td>
                <td class="p-2.5"><input type="number" v-model.number="d.deliveredQty" class="input-field text-xs py-1 text-center w-full" /></td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="flex gap-3 mt-5 pt-4 border-t border-surface-200 justify-end">
          <button @click="doModal.open = false" class="btn-secondary text-sm py-2 px-4">Batal</button>
          <button @click="saveDO" class="btn-primary text-sm py-2 px-5"><CheckCircle :size="14" /> Simpan Surat Jalan</button>
        </div>
      </div>
    </div>

    <!-- Invoice Modal -->
    <div v-if="invModal.open" class="fixed inset-0 bg-surface/85 backdrop-blur-sm z-40 flex items-center justify-center p-4" @click.self="invModal.open = false">
      <div class="bg-surface-50 border border-surface-200 w-full max-w-lg rounded-xl p-6 shadow-2xl animate-fade-in">
        <div class="flex items-center justify-between border-b border-surface-200 pb-4 mb-5">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <Receipt :size="18" class="text-amber-400" /> Buat Invoice Pelanggan
          </h3>
          <button @click="invModal.open = false" class="text-gray-500 hover:text-white">✕</button>
        </div>
        <div v-if="validErr" class="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg mb-4 text-xs flex items-center gap-2">
          <AlertCircle :size="14" /><span>{{ validErr }}</span>
        </div>
        <div class="space-y-4">
          <div>
            <label class="form-label">Referensi SO (Delivered) *</label>
            <select v-model="invForm.soRef" class="input-field" @change="fillInvFromSO">
              <option value="">-- Pilih SO --</option>
              <option v-for="so in store.salesOrders.filter(s => s.status === 'Delivered')" :key="so.id" :value="so.id">
                {{ so.id }} — {{ so.customerName }}
              </option>
            </select>
          </div>
          <div>
            <label class="form-label">Jatuh Tempo *</label>
            <input type="date" v-model="invForm.dueDate" class="input-field" />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="form-label">Subtotal</label>
              <input type="number" v-model.number="invForm.subtotal" class="input-field font-mono" readonly />
            </div>
            <div>
              <label class="form-label">PPN 11%</label>
              <input type="number" v-model.number="invForm.tax" class="input-field font-mono" />
            </div>
          </div>
          <div class="bg-surface-100/30 p-3 rounded-lg flex items-center justify-between">
            <span class="text-gray-400 text-sm">Total Tagihan:</span>
            <span class="text-white font-bold text-lg">Rp {{ (invForm.subtotal + invForm.tax).toLocaleString('id-ID') }}</span>
          </div>
        </div>
        <div class="flex gap-3 mt-5 pt-4 border-t border-surface-200 justify-end">
          <button @click="invModal.open = false" class="btn-secondary text-sm py-2 px-4">Batal</button>
          <button @click="saveInvoice" class="btn-primary text-sm py-2 px-5"><CheckCircle :size="14" /> Buat Invoice</button>
        </div>
      </div>
    </div>

    <!-- Toast -->
    <transition name="toast">
      <div v-if="toast" class="fixed bottom-6 right-6 z-50 bg-amber-700 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 text-sm font-medium">
        <CheckCircle :size="18" />{{ toast }}
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, defineComponent, h } from 'vue'
import {
  TrendingUp, Plus, CheckSquare, Inbox, AlertCircle, CheckCircle,
  Truck, Receipt, Send, FileText, PackageCheck
} from 'lucide-vue-next'
import { useSalesStore, type SalesOrder } from '@/stores/sales'
import { useMasterDataStore } from '@/stores/masterdata'

const store   = useSalesStore()
const mdStore = useMasterDataStore()

const activeTab = ref('so')
const tabs = [
  { id: 'so',       label: 'Sales Order',     icon: FileText    },
  { id: 'do',       label: 'Surat Jalan / DO', icon: Truck       },
  { id: 'invoice',  label: 'Invoice',          icon: Receipt     },
  { id: 'approval', label: 'Approval SO',      icon: CheckSquare },
]

const pendingSOCount = computed(() => store.salesOrders.filter(s => s.status === 'In Approval').length)
const customers       = computed(() => mdStore.customers.filter(c => c.status === 'Aktif'))
const sellableProducts= computed(() => mdStore.products.filter(p => p.sellPrice > 0 && p.status === 'Aktif'))

const revenueMTD = computed(() =>
  store.customerInvoices.filter(i => i.status === 'Paid').reduce((s, i) => s + i.total, 0)
)

const validErr = ref('')
const toast    = ref('')
function showToast(msg: string) { toast.value = msg; setTimeout(() => toast.value = '', 3000) }

// ── Helpers ──────────────────────────────────────────────────────────────────
function soTotal(so: SalesOrder) { return so.details.reduce((s, d) => s + d.totalPrice, 0) }
function isOverdue(date: string) { return new Date(date) < new Date() }

// ── SO Modal ─────────────────────────────────────────────────────────────────
const soModal = reactive({ open: false, mode: 'create' as 'view' | 'create', data: null as SalesOrder | null })
const soForm  = reactive({ customerName: '', customerId: '', salesPic: '', deliveryDate: '', deliveryAddress: '', notes: '', details: [] as any[] })

function openSOModal() { Object.assign(soForm, { customerName: '', customerId: '', salesPic: '', deliveryDate: '', deliveryAddress: '', notes: '', details: [] }); soModal.mode = 'create'; soModal.open = true; validErr.value = '' }
function viewSO(so: SalesOrder) { soModal.data = so; soModal.mode = 'view'; soModal.open = true }
function fillSOCustomer() {
  const c = customers.value.find(x => x.name === soForm.customerName)
  if (c) { soForm.customerId = c.id; soForm.deliveryAddress = c.address }
}
function addSORow() { soForm.details.push({ sku: '', name: '', qty: 1, unit: 'kg', unitPrice: 0, discount: 0, totalPrice: 0 }) }
function fillSORow(row: any) {
  const p = sellableProducts.value.find(x => x.sku === row.sku)
  if (p) { row.name = p.name; row.unit = p.uom; row.unitPrice = p.sellPrice; updateSORow(row) }
}
function updateSORow(row: any) { row.totalPrice = Math.round(row.qty * row.unitPrice * (1 - (row.discount || 0) / 100)) }
function saveSO(status: string) {
  validErr.value = ''
  if (!soForm.customerName) { validErr.value = 'Pilih pelanggan.'; return }
  if (!soForm.salesPic) { validErr.value = 'Pilih sales PIC.'; return }
  if (soForm.details.length === 0) { validErr.value = 'Tambahkan minimal 1 item.'; return }
  if (soForm.details.some(d => !d.sku)) { validErr.value = 'Semua baris harus memilih item.'; return }
  store.addSO({ ...soForm, status: status as any })
  soModal.open = false
  showToast(status === 'Draft' ? 'SO disimpan sebagai Draft.' : 'SO dikirim untuk approval!')
}

// ── SO Approval Modal ─────────────────────────────────────────────────────────
const soApprovalModal  = reactive({ open: false, so: null as SalesOrder | null })
const soApprovalComment = ref('')
function openSOApproval(so: SalesOrder) { soApprovalModal.so = so; soApprovalComment.value = ''; soApprovalModal.open = true }
function doSOApproval(approved: boolean) {
  if (!soApprovalModal.so) return
  store.approveSO(soApprovalModal.so.id, approved, soApprovalComment.value)
  soApprovalModal.open = false
  showToast(approved ? 'SO disetujui!' : 'SO ditolak.')
}

// ── DO Modal ─────────────────────────────────────────────────────────────────
const doModal = reactive({ open: false })
const doForm  = reactive({ soRef: '', customerName: '', deliveryAddress: '', driver: '', vehicle: '', notes: '', details: [] as any[] })
function openDOModal() { Object.assign(doForm, { soRef: '', customerName: '', deliveryAddress: '', driver: '', vehicle: '', notes: '', details: [] }); doModal.open = true; validErr.value = '' }
function fillDOFromSO() {
  const so = store.salesOrders.find(s => s.id === doForm.soRef)
  if (!so) return
  doForm.customerName = so.customerName; doForm.deliveryAddress = so.deliveryAddress
  doForm.details = so.details.map(d => ({ sku: d.sku, name: d.name, unit: d.unit, orderedQty: d.qty, deliveredQty: d.qty }))
}
function saveDO() {
  validErr.value = ''
  if (!doForm.soRef) { validErr.value = 'Pilih referensi SO.'; return }
  if (!doForm.driver.trim()) { validErr.value = 'Nama driver wajib diisi.'; return }
  store.addDO({ ...doForm, status: 'Draft' })
  doModal.open = false
  showToast('Surat jalan berhasil dibuat!')
}

// ── Invoice Modal ─────────────────────────────────────────────────────────────
const invModal = reactive({ open: false })
const invForm  = reactive({ soRef: '', doRef: '', customerName: '', subtotal: 0, discount: 0, tax: 0, total: 0, dueDate: '', details: [] as any[] })
function openInvModal() { Object.assign(invForm, { soRef: '', doRef: '', customerName: '', subtotal: 0, discount: 0, tax: 0, total: 0, dueDate: '', details: [] }); invModal.open = true; validErr.value = '' }
function fillInvFromSO() {
  const so = store.salesOrders.find(s => s.id === invForm.soRef)
  if (!so) return
  invForm.customerName = so.customerName
  const sub = soTotal(so)
  invForm.subtotal = sub
  invForm.tax = Math.round(sub * 0.11)
  invForm.details = so.details.map(d => ({ ...d }))
}
function saveInvoice() {
  validErr.value = ''
  if (!invForm.soRef) { validErr.value = 'Pilih referensi SO.'; return }
  if (!invForm.dueDate) { validErr.value = 'Tanggal jatuh tempo wajib diisi.'; return }
  store.addInvoice({ ...invForm, total: invForm.subtotal + invForm.tax, status: 'Sent' })
  invModal.open = false
  showToast('Invoice pelanggan berhasil dibuat!')
}

// ── Inline StatusBadge ────────────────────────────────────────────────────────
const SOStatusBadge = defineComponent({
  props: { status: String },
  setup(props) {
    const map: Record<string, string> = {
      Draft: 'badge-neutral', 'In Approval': 'badge-warning', Approved: 'badge-success',
      Rejected: 'badge-danger', Revised: 'badge-danger', Delivered: 'badge-info', Invoiced: 'badge-success',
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

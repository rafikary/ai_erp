<template>
  <div class="space-y-6 animate-fade-in pb-12">
    <!-- Header -->
    <div class="flex items-center justify-between flex-wrap gap-4">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-xl flex items-center justify-center shadow-glow"
          style="background: linear-gradient(135deg, #0ea5e9, #0284c7)">
          <ShoppingCart :size="24" class="text-white" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-white">Pembelian</h1>
          <p class="text-gray-500 text-sm mt-0.5">
            PT Kusuma Sarana Pangan — Kelola Purchase Order, Penerimaan Barang, dan Invoice Vendor.
          </p>
        </div>
      </div>
      <div class="flex items-center gap-3 bg-surface-50 border border-surface-200 rounded-lg p-2 px-3">
        <div class="w-2.5 h-2.5 rounded-full bg-sky-500 animate-pulse-slow"></div>
        <div class="text-xs">
          <span class="text-gray-400">PO Menunggu: </span>
          <span class="text-amber-400 font-semibold">{{ pendingApprovalCount }}</span>
        </div>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="card hover:border-sky-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Total PO</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold text-white">{{ store.purchaseOrders.length }}</p>
          <span class="text-xs text-sky-400">{{ store.purchaseOrders.filter(p=>p.status==='Approved'||p.status==='Delivered').length }} aktif</span>
        </div>
      </div>
      <div class="card hover:border-sky-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Menunggu Approval</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold" :class="pendingApprovalCount > 0 ? 'text-amber-400' : 'text-white'">{{ pendingApprovalCount }}</p>
          <span class="text-xs text-gray-500">PO</span>
        </div>
      </div>
      <div class="card hover:border-sky-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Penerimaan Barang</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold text-white">{{ store.goodsReceipts.length }}</p>
          <span class="text-xs text-gray-500">dokumen GR</span>
        </div>
      </div>
      <div class="card hover:border-sky-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Invoice Vendor</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold text-white">{{ store.vendorInvoices.length }}</p>
          <span class="text-xs text-emerald-400">{{ store.vendorInvoices.filter(i=>i.status==='Paid').length }} lunas</span>
        </div>
      </div>
    </div>

    <!-- Tabs -->
    <div class="flex border-b border-surface-200 overflow-x-auto gap-1 scrollbar-none">
      <button v-for="tab in tabs" :key="tab.id" @click="activeTab = tab.id"
        class="px-4 py-3 text-sm font-medium transition-all border-b-2 whitespace-nowrap flex items-center gap-2"
        :class="activeTab === tab.id
          ? 'border-sky-500 text-sky-400 bg-sky-500/5'
          : 'border-transparent text-gray-400 hover:text-white hover:bg-surface-50'">
        <component :is="tab.icon" :size="16" />
        {{ tab.label }}
        <span v-if="tab.id === 'approval' && pendingApprovalCount > 0"
          class="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-surface">
          {{ pendingApprovalCount }}
        </span>
      </button>
    </div>

    <!-- ── 1. PURCHASE ORDER TAB ── -->
    <div v-if="activeTab === 'po'" class="card space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-semibold text-white">Daftar Purchase Order (PO)</h3>
        <button @click="openPOModal" class="btn-primary text-xs py-1.5 px-3"><Plus :size="13" /> Buat PO Baru</button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead><tr class="border-b border-surface-200 text-gray-500 text-xs">
            <th class="pb-3">No. PO</th>
            <th class="pb-3">Tanggal</th>
            <th class="pb-3">Vendor</th>
            <th class="pb-3">Gudang Tujuan</th>
            <th class="pb-3">Tgl. Kirim</th>
            <th class="pb-3 text-right">Total Nilai</th>
            <th class="pb-3 text-center">Status</th>
            <th class="pb-3 text-center">Aksi</th>
          </tr></thead>
          <tbody class="divide-y divide-surface-200/50">
            <tr v-for="po in store.purchaseOrders" :key="po.id" class="table-row-hover">
              <td class="py-3.5 font-mono text-xs text-white font-medium">{{ po.id }}</td>
              <td class="py-3.5 text-gray-400 text-xs">{{ po.date }}</td>
              <td class="py-3.5">
                <div class="text-gray-200 text-xs font-medium">{{ po.vendorName }}</div>
              </td>
              <td class="py-3.5 text-gray-400 text-xs">{{ po.warehouse }}</td>
              <td class="py-3.5 text-gray-400 text-xs">{{ po.deliveryDate }}</td>
              <td class="py-3.5 text-right font-mono text-xs text-emerald-400 font-semibold">
                Rp {{ poTotal(po).toLocaleString('id-ID') }}
              </td>
              <td class="py-3.5 text-center"><StatusBadgePO :status="po.status" /></td>
              <td class="py-3.5 text-center">
                <div class="flex items-center justify-center gap-2">
                  <button @click="viewPODetail(po)" class="text-xs text-sky-400 hover:text-sky-300">Detail</button>
                  <button v-if="po.status === 'Draft' || po.status === 'Revised'"
                    @click="store.sendPOApproval(po.id); showToast('PO dikirim untuk approval!')"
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

    <!-- ── 2. GOODS RECEIPT TAB ── -->
    <div v-if="activeTab === 'gr'" class="card space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-semibold text-white">Penerimaan Barang (Goods Receipt)</h3>
        <button @click="openGRModal" class="btn-primary text-xs py-1.5 px-3"><Plus :size="13" /> Buat GR</button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead><tr class="border-b border-surface-200 text-gray-500 text-xs">
            <th class="pb-3">No. GR</th>
            <th class="pb-3">Tanggal Terima</th>
            <th class="pb-3">Ref. PO</th>
            <th class="pb-3">Vendor</th>
            <th class="pb-3">Gudang</th>
            <th class="pb-3">Diterima Oleh</th>
            <th class="pb-3 text-right">SKU</th>
            <th class="pb-3 text-center">Status</th>
            <th class="pb-3 text-center">Aksi</th>
          </tr></thead>
          <tbody class="divide-y divide-surface-200/50">
            <tr v-for="gr in store.goodsReceipts" :key="gr.id" class="table-row-hover">
              <td class="py-3.5 font-mono text-xs text-white font-medium">{{ gr.id }}</td>
              <td class="py-3.5 text-gray-400 text-xs">{{ gr.date }}</td>
              <td class="py-3.5 text-sky-400 font-mono text-xs">{{ gr.poRef }}</td>
              <td class="py-3.5 text-gray-200 text-xs">{{ gr.vendorName }}</td>
              <td class="py-3.5 text-gray-400 text-xs">{{ gr.warehouse }}</td>
              <td class="py-3.5 text-gray-200 text-xs">{{ gr.receivedBy }}</td>
              <td class="py-3.5 text-right font-mono text-xs text-gray-200">{{ gr.details.length }}</td>
              <td class="py-3.5 text-center">
                <span v-if="gr.status === 'Posted'" class="badge badge-success text-[10px]">Posted</span>
                <span v-else class="badge badge-warning text-[10px]">Draft</span>
              </td>
              <td class="py-3.5 text-center">
                <div class="flex items-center justify-center gap-2">
                  <button @click="viewGRDetail(gr)" class="text-xs text-sky-400 hover:text-sky-300">Detail</button>
                  <button v-if="gr.status === 'Draft'"
                    @click="store.postGR(gr.id); showToast('GR berhasil di-posting!')"
                    class="text-xs bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 font-medium">
                    Post
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="store.goodsReceipts.length === 0">
              <td colspan="9" class="py-10 text-center text-gray-500 text-sm">Belum ada penerimaan barang.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ── 3. VENDOR INVOICE TAB ── -->
    <div v-if="activeTab === 'invoice'" class="card space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-semibold text-white">Invoice dari Vendor</h3>
        <button @click="openInvoiceModal" class="btn-primary text-xs py-1.5 px-3"><Plus :size="13" /> Input Invoice</button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead><tr class="border-b border-surface-200 text-gray-500 text-xs">
            <th class="pb-3">No. Inv. Sistem</th>
            <th class="pb-3">No. Inv. Vendor</th>
            <th class="pb-3">Tanggal</th>
            <th class="pb-3">Jatuh Tempo</th>
            <th class="pb-3">Vendor</th>
            <th class="pb-3">Ref. PO</th>
            <th class="pb-3 text-right">Total Tagihan</th>
            <th class="pb-3 text-center">Status</th>
            <th class="pb-3 text-center">Aksi</th>
          </tr></thead>
          <tbody class="divide-y divide-surface-200/50">
            <tr v-for="inv in store.vendorInvoices" :key="inv.id" class="table-row-hover">
              <td class="py-3.5 font-mono text-xs text-white font-medium">{{ inv.id }}</td>
              <td class="py-3.5 font-mono text-xs text-gray-400">{{ inv.invoiceNo }}</td>
              <td class="py-3.5 text-gray-400 text-xs">{{ inv.date }}</td>
              <td class="py-3.5 text-xs" :class="isOverdue(inv.dueDate) && inv.status !== 'Paid' ? 'text-red-400 font-semibold' : 'text-gray-400'">
                {{ inv.dueDate }}
                <span v-if="isOverdue(inv.dueDate) && inv.status !== 'Paid'" class="ml-1 text-[9px] text-red-400">(JATUH TEMPO)</span>
              </td>
              <td class="py-3.5 text-gray-200 text-xs">{{ inv.vendorName }}</td>
              <td class="py-3.5 text-sky-400 font-mono text-xs">{{ inv.poRef }}</td>
              <td class="py-3.5 text-right font-mono text-sm text-white font-bold">Rp {{ inv.total.toLocaleString('id-ID') }}</td>
              <td class="py-3.5 text-center">
                <span v-if="inv.status === 'Paid'" class="badge badge-success text-[10px]">Lunas</span>
                <span v-else-if="inv.status === 'Verified'" class="badge badge-info text-[10px]">Terverifikasi</span>
                <span v-else-if="inv.status === 'Overdue'" class="badge badge-danger text-[10px]">Jatuh Tempo</span>
                <span v-else class="badge badge-warning text-[10px]">Draft</span>
              </td>
              <td class="py-3.5 text-center">
                <button v-if="inv.status === 'Verified'"
                  @click="store.payInvoice(inv.id); showToast('Pembayaran invoice berhasil!')"
                  class="text-xs bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 font-medium">
                  Tandai Lunas
                </button>
                <span v-else class="text-xs text-gray-600">—</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ── 4. APPROVAL TAB ── -->
    <div v-if="activeTab === 'approval'" class="card space-y-4">
      <h3 class="text-base font-semibold text-white flex items-center gap-2">
        <CheckSquare :size="18" class="text-amber-400" />
        Approval Purchase Order Tertunda
      </h3>

      <div v-if="pendingApprovalCount === 0" class="flex flex-col items-center justify-center py-12 text-gray-500 space-y-2">
        <Inbox :size="32" class="text-gray-600" />
        <p class="text-sm">Tidak ada PO yang menunggu persetujuan.</p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead><tr class="border-b border-surface-200 text-gray-500 text-xs">
            <th class="pb-3">No. PO</th>
            <th class="pb-3">Tanggal</th>
            <th class="pb-3">Vendor</th>
            <th class="pb-3">Gudang</th>
            <th class="pb-3 text-right">Nilai PO</th>
            <th class="pb-3">Catatan</th>
            <th class="pb-3 text-center">Tindakan</th>
          </tr></thead>
          <tbody class="divide-y divide-surface-200/50">
            <tr v-for="po in store.purchaseOrders.filter(p => p.status === 'In Approval')" :key="po.id" class="table-row-hover">
              <td class="py-3.5 font-mono text-xs text-white font-medium">{{ po.id }}</td>
              <td class="py-3.5 text-gray-400 text-xs">{{ po.date }}</td>
              <td class="py-3.5 text-gray-200 text-xs font-medium">{{ po.vendorName }}</td>
              <td class="py-3.5 text-gray-400 text-xs">{{ po.warehouse }}</td>
              <td class="py-3.5 text-right font-mono text-xs text-emerald-400 font-bold">
                Rp {{ poTotal(po).toLocaleString('id-ID') }}
              </td>
              <td class="py-3.5 text-gray-300 text-xs max-w-[180px] truncate" :title="po.notes">{{ po.notes || '—' }}</td>
              <td class="py-3.5 text-center">
                <button @click="openApprovalModal(po)" class="btn-primary text-xs py-1 px-3 bg-amber-600 hover:bg-amber-500">
                  Review & Setujui
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ─────── MODALS ─────── -->

    <!-- PO Detail / Create Modal -->
    <div v-if="poModal.open" class="fixed inset-0 bg-surface/85 backdrop-blur-sm z-40 flex items-center justify-center p-4 overflow-y-auto" @click.self="poModal.open = false">
      <div class="bg-surface-50 border border-surface-200 w-full max-w-3xl rounded-xl p-6 shadow-2xl animate-fade-in my-8">
        <div class="flex items-center justify-between border-b border-surface-200 pb-4 mb-5">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <ShoppingCart :size="18" class="text-sky-400" />
            {{ poModal.mode === 'view' ? 'Detail PO: ' + poModal.data?.id : 'Buat Purchase Order Baru' }}
          </h3>
          <button @click="poModal.open = false" class="text-gray-500 hover:text-white">✕</button>
        </div>

        <!-- VIEW MODE -->
        <div v-if="poModal.mode === 'view' && poModal.data" class="space-y-4">
          <div class="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <div><p class="text-xs text-gray-500">Vendor</p><p class="text-white font-medium mt-1">{{ poModal.data.vendorName }}</p></div>
            <div><p class="text-xs text-gray-500">Tgl. Order</p><p class="text-gray-200 mt-1">{{ poModal.data.date }}</p></div>
            <div><p class="text-xs text-gray-500">Tgl. Pengiriman</p><p class="text-gray-200 mt-1">{{ poModal.data.deliveryDate }}</p></div>
            <div><p class="text-xs text-gray-500">Gudang</p><p class="text-gray-200 mt-1">{{ poModal.data.warehouse }}</p></div>
            <div><p class="text-xs text-gray-500">Status</p><div class="mt-1"><StatusBadgePO :status="poModal.data.status" /></div></div>
            <div><p class="text-xs text-gray-500">Total Nilai</p><p class="text-emerald-400 font-bold mt-1">Rp {{ poTotal(poModal.data).toLocaleString('id-ID') }}</p></div>
          </div>
          <div v-if="poModal.data.notes" class="bg-surface-100/30 p-3 rounded-lg text-xs text-gray-300">{{ poModal.data.notes }}</div>
          <div class="border border-surface-200 rounded-lg overflow-hidden">
            <div class="bg-surface-100 p-2.5 px-4 text-xs font-semibold text-gray-400 border-b border-surface-200">Detail Item PO</div>
            <table class="w-full text-xs">
              <thead><tr class="border-b border-surface-200 text-gray-500 font-semibold"><th class="p-2.5">SKU / Nama</th><th class="p-2.5 text-right">Qty</th><th class="p-2.5 text-right">Harga Satuan</th><th class="p-2.5 text-right">Total</th></tr></thead>
              <tbody class="divide-y divide-surface-200/50">
                <tr v-for="d in poModal.data.details" :key="d.sku">
                  <td class="p-2.5"><div class="text-white font-medium">{{ d.name }}</div><div class="text-gray-500 font-mono text-[10px]">{{ d.sku }}</div></td>
                  <td class="p-2.5 text-right font-mono text-gray-200">{{ d.qty }} {{ d.unit }}</td>
                  <td class="p-2.5 text-right font-mono text-gray-400">Rp {{ d.unitPrice.toLocaleString('id-ID') }}</td>
                  <td class="p-2.5 text-right font-mono font-bold text-emerald-400">Rp {{ d.totalPrice.toLocaleString('id-ID') }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- CREATE MODE -->
        <div v-else-if="poModal.mode === 'create'" class="space-y-4">
          <div v-if="validErr" class="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg text-xs flex items-center gap-2">
            <AlertCircle :size="14" /><span>{{ validErr }}</span>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="form-label">Vendor *</label>
              <select v-model="poForm.vendorName" class="input-field">
                <option value="">-- Pilih Vendor --</option>
                <option v-for="v in vendors" :key="v.id" :value="v.name">{{ v.name }}</option>
              </select>
            </div>
            <div>
              <label class="form-label">Gudang Tujuan *</label>
              <select v-model="poForm.warehouse" class="input-field">
                <option value="">-- Pilih Gudang --</option>
                <option>Gudang Bahan Baku</option><option>Gudang Cold Storage 1</option>
                <option>Gudang Cold Storage 2</option><option>Gudang Transit</option>
              </select>
            </div>
            <div>
              <label class="form-label">Tanggal Pengiriman *</label>
              <input type="date" v-model="poForm.deliveryDate" class="input-field" />
            </div>
            <div>
              <label class="form-label">Catatan</label>
              <input type="text" v-model="poForm.notes" class="input-field" placeholder="Keterangan PO" />
            </div>
          </div>
          <!-- Items -->
          <div class="flex justify-end">
            <button @click="addPORow" class="btn-secondary text-xs py-1">+ Tambah Item</button>
          </div>
          <div v-if="poForm.details.length > 0" class="border border-surface-200 rounded-lg overflow-hidden">
            <table class="w-full text-xs">
              <thead><tr class="bg-surface-100 border-b border-surface-200 text-gray-500 font-semibold">
                <th class="p-2.5">SKU / Item</th><th class="p-2.5 text-center w-24">Qty</th>
                <th class="p-2.5 text-right w-32">Harga Satuan</th><th class="p-2.5 text-right w-32">Total</th>
                <th class="p-2.5 text-center w-12">Del</th>
              </tr></thead>
              <tbody class="divide-y divide-surface-200/50">
                <tr v-for="(row, i) in poForm.details" :key="i">
                  <td class="p-2">
                    <select v-model="row.sku" class="input-field text-xs py-1" @change="fillPORow(row)">
                      <option value="">-- Pilih Item --</option>
                      <option v-for="p in skuList" :key="p.sku" :value="p.sku">{{ p.sku }} - {{ p.name }}</option>
                    </select>
                  </td>
                  <td class="p-2"><input type="number" v-model.number="row.qty" class="input-field text-xs py-1 text-center" @input="updateRowTotal(row)" /></td>
                  <td class="p-2"><input type="number" v-model.number="row.unitPrice" class="input-field text-xs py-1 text-right font-mono" @input="updateRowTotal(row)" /></td>
                  <td class="p-2 text-right font-mono font-bold text-emerald-400">Rp {{ row.totalPrice.toLocaleString('id-ID') }}</td>
                  <td class="p-2 text-center"><button @click="poForm.details.splice(i,1)" class="text-red-400 hover:text-red-300 text-xs">✕</button></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="flex items-center justify-end gap-3 pt-3 border-t border-surface-200">
            <button @click="poModal.open = false" class="btn-secondary text-sm py-2 px-4">Batal</button>
            <button @click="savePO('Draft')" class="btn-secondary text-sm py-2 px-4 border-amber-500/30 text-amber-400 hover:text-amber-300">Simpan Draft</button>
            <button @click="savePO('In Approval')" class="btn-primary text-sm py-2 px-5">
              <Send :size="14" /> Submit Approval
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Approval Modal -->
    <div v-if="approvalModal.open" class="fixed inset-0 bg-surface/85 backdrop-blur-sm z-50 flex items-center justify-center p-4" @click.self="approvalModal.open = false">
      <div class="bg-surface-50 border border-amber-500/30 w-full max-w-lg rounded-xl p-6 shadow-2xl animate-fade-in">
        <h3 class="text-base font-bold text-white mb-4 flex items-center gap-2">
          <CheckSquare :size="18" class="text-amber-400" /> Review PO: {{ approvalModal.po?.id }}
        </h3>
        <div class="bg-surface-100/30 p-4 rounded-lg text-sm space-y-2 mb-4">
          <div class="flex justify-between"><span class="text-gray-500">Vendor:</span><span class="text-white font-medium">{{ approvalModal.po?.vendorName }}</span></div>
          <div class="flex justify-between"><span class="text-gray-500">Total Nilai:</span><span class="text-emerald-400 font-bold">Rp {{ approvalModal.po ? poTotal(approvalModal.po).toLocaleString('id-ID') : 0 }}</span></div>
          <div class="flex justify-between"><span class="text-gray-500">Tgl. Pengiriman:</span><span class="text-gray-200">{{ approvalModal.po?.deliveryDate }}</span></div>
        </div>
        <div class="mb-4">
          <label class="form-label">Komentar Approval (opsional)</label>
          <textarea v-model="approvalComment" class="input-field resize-none" rows="2" placeholder="Tuliskan 'revisi' atau 'perbaiki' untuk mengirim kembali ke drafter..." />
        </div>
        <div class="flex gap-3">
          <button @click="approvalModal.open = false" class="btn-secondary text-sm py-2 flex-1">Batal</button>
          <button @click="doApproval(false)" class="flex-1 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition-colors">✕ Tolak</button>
          <button @click="doApproval(true)" class="flex-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors">✓ Setujui</button>
        </div>
      </div>
    </div>

    <!-- GR Modal (simplified) -->
    <div v-if="grModal.open" class="fixed inset-0 bg-surface/85 backdrop-blur-sm z-40 flex items-center justify-center p-4 overflow-y-auto" @click.self="grModal.open = false">
      <div class="bg-surface-50 border border-surface-200 w-full max-w-2xl rounded-xl p-6 shadow-2xl animate-fade-in my-8">
        <div class="flex items-center justify-between border-b border-surface-200 pb-4 mb-5">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <PackageCheck :size="18" class="text-emerald-400" /> Buat Penerimaan Barang (GR)
          </h3>
          <button @click="grModal.open = false" class="text-gray-500 hover:text-white">✕</button>
        </div>
        <div v-if="validErr" class="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg mb-4 text-xs flex items-center gap-2">
          <AlertCircle :size="14" /><span>{{ validErr }}</span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="form-label">Referensi PO (Approved/Delivered) *</label>
            <select v-model="grForm.poRef" class="input-field" @change="fillGRFromPO">
              <option value="">-- Pilih PO --</option>
              <option v-for="po in store.purchaseOrders.filter(p => p.status === 'Approved')" :key="po.id" :value="po.id">
                {{ po.id }} — {{ po.vendorName }}
              </option>
            </select>
          </div>
          <div>
            <label class="form-label">Gudang Penerima *</label>
            <select v-model="grForm.warehouse" class="input-field">
              <option>Gudang Bahan Baku</option><option>Gudang Cold Storage 1</option>
              <option>Gudang Cold Storage 2</option><option>Gudang Transit</option>
            </select>
          </div>
          <div>
            <label class="form-label">Diterima Oleh *</label>
            <select v-model="grForm.receivedBy" class="input-field">
              <option value="">-- Pilih --</option>
              <option>Ridho A. Bimantara</option><option>Henry Rosandy</option><option>Josef Boediarto</option>
            </select>
          </div>
          <div>
            <label class="form-label">Catatan Penerimaan</label>
            <input type="text" v-model="grForm.notes" class="input-field" placeholder="Kondisi barang, dll." />
          </div>
        </div>
        <div v-if="grForm.details.length > 0" class="mt-4 border border-surface-200 rounded-lg overflow-hidden">
          <div class="bg-surface-100 p-2.5 px-4 text-xs font-semibold text-gray-400 border-b border-surface-200">Verifikasi Qty Diterima</div>
          <table class="w-full text-xs">
            <thead><tr class="bg-surface-50 border-b border-surface-200 text-gray-500 font-semibold">
              <th class="p-2.5">Nama Item</th><th class="p-2.5 text-right">Qty PO</th>
              <th class="p-2.5 text-center w-28">Qty Diterima *</th><th class="p-2.5 text-center w-28">Status QC *</th>
            </tr></thead>
            <tbody class="divide-y divide-surface-200/50">
              <tr v-for="d in grForm.details" :key="d.sku">
                <td class="p-2.5"><div class="text-white font-medium">{{ d.name }}</div><div class="text-gray-500 font-mono text-[10px]">{{ d.sku }}</div></td>
                <td class="p-2.5 text-right font-mono text-gray-300">{{ d.orderedQty }} {{ d.unit }}</td>
                <td class="p-2.5 text-center"><input type="number" v-model.number="d.receivedQty" class="input-field text-xs py-1 text-center w-full" /></td>
                <td class="p-2.5"><select v-model="d.qcStatus" class="input-field text-xs py-1">
                  <option>OK</option><option>Partial</option><option>Rejected</option>
                </select></td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="flex items-center justify-end gap-3 mt-5 pt-4 border-t border-surface-200">
          <button @click="grModal.open = false" class="btn-secondary text-sm py-2 px-4">Batal</button>
          <button @click="saveGR" class="btn-primary text-sm py-2 px-5"><CheckCircle :size="14" /> Simpan GR</button>
        </div>
      </div>
    </div>

    <!-- Invoice Modal (simplified) -->
    <div v-if="invModal.open" class="fixed inset-0 bg-surface/85 backdrop-blur-sm z-40 flex items-center justify-center p-4" @click.self="invModal.open = false">
      <div class="bg-surface-50 border border-surface-200 w-full max-w-lg rounded-xl p-6 shadow-2xl animate-fade-in">
        <div class="flex items-center justify-between border-b border-surface-200 pb-4 mb-5">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <Receipt :size="18" class="text-sky-400" /> Input Invoice Vendor
          </h3>
          <button @click="invModal.open = false" class="text-gray-500 hover:text-white">✕</button>
        </div>
        <div v-if="validErr" class="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg mb-4 text-xs flex items-center gap-2">
          <AlertCircle :size="14" /><span>{{ validErr }}</span>
        </div>
        <div class="space-y-4">
          <div>
            <label class="form-label">Referensi PO *</label>
            <select v-model="invForm.poRef" class="input-field" @change="fillInvoiceFromPO">
              <option value="">-- Pilih PO (Delivered) --</option>
              <option v-for="po in store.purchaseOrders.filter(p => p.status === 'Delivered')" :key="po.id" :value="po.id">
                {{ po.id }} — {{ po.vendorName }}
              </option>
            </select>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="form-label">No. Invoice Vendor *</label>
              <input type="text" v-model="invForm.invoiceNo" class="input-field" placeholder="PMJ/INV/2026/xxx" />
            </div>
            <div>
              <label class="form-label">Jatuh Tempo *</label>
              <input type="date" v-model="invForm.dueDate" class="input-field" />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="form-label">Subtotal (Rp)</label>
              <input type="number" v-model.number="invForm.subtotal" class="input-field font-mono" @input="calcInvTotal" />
            </div>
            <div>
              <label class="form-label">PPN 11% (Rp)</label>
              <input type="number" v-model.number="invForm.tax" class="input-field font-mono" @input="calcInvTotal" />
            </div>
          </div>
          <div class="bg-surface-100/30 p-3 rounded-lg flex items-center justify-between">
            <span class="text-gray-400 text-sm">Total Tagihan:</span>
            <span class="text-white font-bold text-lg">Rp {{ invForm.total.toLocaleString('id-ID') }}</span>
          </div>
        </div>
        <div class="flex items-center justify-end gap-3 mt-5 pt-4 border-t border-surface-200">
          <button @click="invModal.open = false" class="btn-secondary text-sm py-2 px-4">Batal</button>
          <button @click="saveInvoice" class="btn-primary text-sm py-2 px-5"><CheckCircle :size="14" /> Simpan Invoice</button>
        </div>
      </div>
    </div>

    <!-- Toast -->
    <transition name="toast">
      <div v-if="toast" class="fixed bottom-6 right-6 z-50 bg-sky-600 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 text-sm font-medium">
        <CheckCircle :size="18" />{{ toast }}
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import {
  ShoppingCart, Plus, CheckSquare, Inbox, AlertCircle, CheckCircle,
  PackageCheck, Receipt, Send, FileText, Truck
} from 'lucide-vue-next'
import { usePurchasingStore, type PurchaseOrder, type GoodsReceipt } from '@/stores/purchasing'
import { useMasterDataStore } from '@/stores/masterdata'

const store = usePurchasingStore()
const mdStore = useMasterDataStore()

const activeTab = ref('po')
const tabs = [
  { id: 'po',       label: 'Purchase Order',     icon: FileText    },
  { id: 'gr',       label: 'Penerimaan Barang',  icon: PackageCheck },
  { id: 'invoice',  label: 'Invoice Vendor',     icon: Receipt     },
  { id: 'approval', label: 'Approval PO',        icon: CheckSquare },
]

const pendingApprovalCount = computed(() => store.purchaseOrders.filter(p => p.status === 'In Approval').length)

const vendors  = computed(() => mdStore.vendors.filter(v => v.status === 'Aktif'))
const skuList  = computed(() => mdStore.products)

const validErr = ref('')
const toast    = ref('')
function showToast(msg: string) { toast.value = msg; setTimeout(() => toast.value = '', 3000) }

// ── PO helpers ──────────────────────────────────────────────────────────────
function poTotal(po: PurchaseOrder) { return po.details.reduce((s, d) => s + d.totalPrice, 0) }
function isOverdue(date: string) { return new Date(date) < new Date() }

// ── PO Modal ─────────────────────────────────────────────────────────────────
const poModal = reactive({ open: false, mode: 'view' as 'view' | 'create', data: null as PurchaseOrder | null })
const poForm  = reactive({ vendorName: '', warehouse: '', deliveryDate: '', notes: '', details: [] as any[] })

function openPOModal() { Object.assign(poForm, { vendorName: '', warehouse: '', deliveryDate: '', notes: '', details: [] }); poModal.mode = 'create'; poModal.open = true; validErr.value = '' }
function viewPODetail(po: PurchaseOrder) { poModal.data = po; poModal.mode = 'view'; poModal.open = true }

function addPORow() {
  poForm.details.push({ sku: '', name: '', qty: 1, unit: 'kg', unitPrice: 0, totalPrice: 0 })
}
function fillPORow(row: any) {
  const p = skuList.value.find(x => x.sku === row.sku)
  if (p) { row.name = p.name; row.unit = p.uom; row.unitPrice = p.costPrice; row.totalPrice = row.qty * row.unitPrice }
}
function updateRowTotal(row: any) { row.totalPrice = (row.qty || 0) * (row.unitPrice || 0) }

function savePO(status: string) {
  validErr.value = ''
  if (!poForm.vendorName) { validErr.value = 'Pilih vendor terlebih dahulu.'; return }
  if (!poForm.warehouse)  { validErr.value = 'Pilih gudang tujuan.'; return }
  if (poForm.details.length === 0) { validErr.value = 'Tambahkan minimal 1 item.'; return }
  if (poForm.details.some(d => !d.sku)) { validErr.value = 'Semua baris harus memilih item.'; return }

  const vendor = vendors.value.find(v => v.name === poForm.vendorName)
  store.addPO({
    vendorId: vendor?.id || '',
    vendorName: poForm.vendorName,
    warehouse: poForm.warehouse,
    deliveryDate: poForm.deliveryDate,
    notes: poForm.notes,
    status: status as any,
    details: poForm.details,
  })
  poModal.open = false
  showToast(status === 'Draft' ? 'PO disimpan sebagai Draft.' : 'PO berhasil dikirim untuk approval!')
}

// ── Approval Modal ───────────────────────────────────────────────────────────
const approvalModal  = reactive({ open: false, po: null as PurchaseOrder | null })
const approvalComment = ref('')
function openApprovalModal(po: PurchaseOrder) { approvalModal.po = po; approvalComment.value = ''; approvalModal.open = true }
function doApproval(approved: boolean) {
  if (!approvalModal.po) return
  store.approvePO(approvalModal.po.id, approved, approvalComment.value)
  approvalModal.open = false
  showToast(approved ? 'PO disetujui!' : 'PO ditolak / dikembalikan ke drafter.')
}

// ── GR Modal ─────────────────────────────────────────────────────────────────
const grModal = reactive({ open: false })
const grForm  = reactive({ poRef: '', vendorName: '', warehouse: 'Gudang Bahan Baku', receivedBy: '', notes: '', details: [] as any[] })

function openGRModal() { Object.assign(grForm, { poRef: '', vendorName: '', warehouse: 'Gudang Bahan Baku', receivedBy: '', notes: '', details: [] }); grModal.open = true; validErr.value = '' }
function fillGRFromPO() {
  const po = store.purchaseOrders.find(p => p.id === grForm.poRef)
  if (!po) return
  grForm.vendorName = po.vendorName
  grForm.details = po.details.map(d => ({ sku: d.sku, name: d.name, unit: d.unit, orderedQty: d.qty, receivedQty: d.qty, qcStatus: 'OK' }))
}
function saveGR() {
  validErr.value = ''
  if (!grForm.poRef) { validErr.value = 'Pilih referensi PO.'; return }
  if (!grForm.receivedBy) { validErr.value = 'Pilih penerima barang.'; return }
  store.addGR({ ...grForm, status: 'Draft' })
  grModal.open = false
  showToast('Penerimaan barang berhasil disimpan!')
}

// ── Invoice Modal ────────────────────────────────────────────────────────────
const invModal = reactive({ open: false })
const invForm  = reactive({ poRef: '', grRef: '', vendorName: '', invoiceNo: '', dueDate: '', subtotal: 0, tax: 0, total: 0, details: [] as any[] })

function openInvoiceModal() { Object.assign(invForm, { poRef: '', grRef: '', vendorName: '', invoiceNo: '', dueDate: '', subtotal: 0, tax: 0, total: 0, details: [] }); invModal.open = true; validErr.value = '' }
function fillInvoiceFromPO() {
  const po = store.purchaseOrders.find(p => p.id === invForm.poRef)
  if (!po) return
  invForm.vendorName = po.vendorName
  const sub = po.details.reduce((s, d) => s + d.totalPrice, 0)
  invForm.subtotal = sub
  invForm.tax = Math.round(sub * 0.11)
  invForm.total = invForm.subtotal + invForm.tax
  invForm.details = po.details.map(d => ({ ...d }))
}
function calcInvTotal() { invForm.total = (invForm.subtotal || 0) + (invForm.tax || 0) }
function saveInvoice() {
  validErr.value = ''
  if (!invForm.poRef) { validErr.value = 'Pilih referensi PO.'; return }
  if (!invForm.invoiceNo.trim()) { validErr.value = 'Nomor invoice vendor wajib diisi.'; return }
  if (!invForm.dueDate) { validErr.value = 'Tanggal jatuh tempo wajib diisi.'; return }
  store.addInvoice({ ...invForm, status: 'Verified' })
  invModal.open = false
  showToast('Invoice vendor berhasil diinput!')
}

// ── GR Detail Modal ──────────────────────────────────────────────────────────
function viewGRDetail(gr: GoodsReceipt) {
  // simplified: just show toast
  showToast(`Detail GR ${gr.id}: ${gr.details.length} item diterima dari ${gr.vendorName}`)
}
</script>

<script lang="ts">
// StatusBadgePO sebagai inline component
import { defineComponent, h } from 'vue'
const StatusBadgePO = defineComponent({
  props: { status: String },
  setup(props) {
    const map: Record<string, string> = {
      Draft: 'badge-neutral', 'In Approval': 'badge-warning', Approved: 'badge-success',
      Rejected: 'badge-danger', Revised: 'badge-danger', Delivered: 'badge-info', Invoiced: 'badge-success',
    }
    return () => h('span', { class: `badge ${map[props.status || ''] || 'badge-neutral'} text-[10px]` }, props.status)
  }
})
export { StatusBadgePO }
</script>

<style scoped>
.form-label { @apply block text-xs text-gray-400 mb-1.5 font-semibold; }
.toast-enter-active, .toast-leave-active { transition: all 0.35s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(12px); }
</style>

<template>
  <div class="space-y-6 animate-fade-in pb-12">
    <!-- Header -->
    <div class="flex items-center justify-between flex-wrap gap-4">
      <div class="flex items-center gap-4">
        <div
          class="w-12 h-12 rounded-xl flex items-center justify-center shadow-glow"
          style="background: linear-gradient(135deg, #10b981, #059669)"
        >
          <Package :size="24" class="text-white" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-white">Inventaris & Gudang</h1>
          <p class="text-gray-500 text-sm mt-0.5">
            PT Kusuma Sarana Pangan — Sistem Manajemen Stok, Opname, Penyesuaian, Transfer, dan Transformasi Material.
          </p>
        </div>
      </div>
      
      <!-- Quick Info / Status -->
      <div class="flex items-center gap-3 bg-surface-50 border border-surface-200 rounded-lg p-2 px-3">
        <div class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse-slow"></div>
        <div class="text-xs">
          <span class="text-gray-400">Status Sistem: </span>
          <span class="text-emerald-400 font-semibold">Tersinkronisasi</span>
        </div>
      </div>
    </div>

    <!-- Mini stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="card hover:border-emerald-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Total SKU Produk</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold text-white">{{ store.items.length }}</p>
          <span class="text-xs text-emerald-400 font-medium">Bahan & Hasil</span>
        </div>
      </div>
      <div class="card hover:border-emerald-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Stok Kritis</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold text-red-400">{{ criticalStockCount }}</p>
          <span class="text-xs text-gray-500">di bawah batas min</span>
        </div>
      </div>
      <div class="card hover:border-emerald-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Nilai Total Inventaris</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold text-white">Rp 1,23 Miliar</p>
          <span class="text-xs text-gray-500">Estimasi aset</span>
        </div>
      </div>
      <div class="card hover:border-emerald-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Menunggu Persetujuan</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold" :class="pendingApprovalsCount > 0 ? 'text-amber-400' : 'text-white'">
            {{ pendingApprovalsCount }}
          </p>
          <span class="text-xs text-gray-500">Dokumen SA & TF</span>
        </div>
      </div>
    </div>

    <!-- Navigation Tabs -->
    <div class="flex border-b border-surface-200 overflow-x-auto gap-1 scrollbar-none">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        @click="activeTab = tab.id"
        class="px-4 py-3 text-sm font-medium transition-all border-b-2 whitespace-nowrap flex items-center gap-2"
        :class="activeTab === tab.id 
          ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5' 
          : 'border-transparent text-gray-400 hover:text-white hover:bg-surface-50'"
      >
        <component :is="tab.icon" :size="16" />
        {{ tab.label }}
        <span 
          v-if="tab.id === 'approval' && pendingApprovalsCount > 0"
          class="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-surface"
        >
          {{ pendingApprovalsCount }}
        </span>
      </button>
    </div>

    <!-- Active Tab Panel Content -->
    <div class="min-h-[400px]">
      
      <!-- 1. DASHBOARD SUMMARY TAB -->
      <div v-if="activeTab === 'dashboard'" class="space-y-6">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Left: Overview list of Items -->
          <div class="card lg:col-span-2 space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="text-base font-semibold text-white">Stok Terkini & Level Minimum</h3>
              <span class="text-xs text-emerald-400">Total: {{ store.items.length }} Item</span>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-left text-sm">
                <thead>
                  <tr class="border-b border-surface-200 text-gray-500 text-xs">
                    <th class="pb-3">SKU / Nama Barang</th>
                    <th class="pb-3">Tipe</th>
                    <th class="pb-3 text-right">Harga Satuan</th>
                    <th class="pb-3 text-right">Stok Sistem</th>
                    <th class="pb-3 text-right">Stok Min</th>
                    <th class="pb-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-surface-200/50">
                  <tr v-for="item in store.items" :key="item.sku" class="table-row-hover">
                    <td class="py-3.5">
                      <div class="font-medium text-white">{{ item.name }}</div>
                      <div class="text-xs text-gray-500 mt-0.5">{{ item.sku }}</div>
                    </td>
                    <td class="py-3.5 text-gray-400 text-xs">{{ item.type }}</td>
                    <td class="py-3.5 text-right font-mono text-gray-300">
                      Rp {{ item.price.toLocaleString('id-ID') }}
                    </td>
                    <td class="py-3.5 text-right font-semibold font-mono" :class="item.stock <= item.minStock ? 'text-red-400' : 'text-emerald-400'">
                      {{ item.stock }} {{ item.unit }}
                    </td>
                    <td class="py-3.5 text-right font-mono text-gray-500">
                      {{ item.minStock }} {{ item.unit }}
                    </td>
                    <td class="py-3.5 text-center">
                      <span v-if="item.stock <= item.minStock" class="badge badge-danger text-[10px]">Stok Rendah</span>
                      <span v-else class="badge badge-success text-[10px]">Aman</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Right: Critical stock list & Quick actions -->
          <div class="space-y-6">
            <!-- Alert Stock Kritis -->
            <div class="card bg-red-500/10 border-red-500/20 space-y-4">
              <div class="flex items-center gap-2 text-red-400">
                <AlertCircle :size="18" />
                <h4 class="font-semibold text-sm">Pemberitahuan Stok Kritis</h4>
              </div>
              <div v-if="criticalStockCount === 0" class="text-xs text-gray-400">
                Semua stok barang berada di atas batas minimum. Aman!
              </div>
              <ul v-else class="space-y-3">
                <li 
                  v-for="item in store.items.filter(i => i.stock <= i.minStock)" 
                  :key="item.sku"
                  class="flex items-center justify-between text-xs border-b border-surface-200/30 pb-2 last:border-b-0"
                >
                  <div>
                    <span class="font-medium text-white block">{{ item.name }}</span>
                    <span class="text-gray-500 font-mono text-[10px]">{{ item.sku }}</span>
                  </div>
                  <div class="text-right">
                    <span class="text-red-400 font-bold font-mono">{{ item.stock }}</span>
                    <span class="text-gray-500 font-mono"> / {{ item.minStock }} {{ item.unit }}</span>
                  </div>
                </li>
              </ul>
            </div>

            <!-- Quick shortcuts -->
            <div class="card space-y-4">
              <h3 class="text-sm font-semibold text-white">Pintasan Cepat</h3>
              <div class="grid grid-cols-1 gap-2">
                <button @click="openModal('opname')" class="btn-secondary text-xs w-full justify-start py-2.5">
                  <Plus :size="14" class="text-emerald-400" />
                  Mulai Stock Opname Baru
                </button>
                <button @click="openModal('adjustment')" class="btn-secondary text-xs w-full justify-start py-2.5">
                  <Sliders :size="14" class="text-amber-400" />
                  Buat Penyesuaian Stok
                </button>
                <button @click="openModal('transfer')" class="btn-secondary text-xs w-full justify-start py-2.5">
                  <ArrowLeftRight :size="14" class="text-indigo-400" />
                  Transfer Antar Gudang
                </button>
                <button @click="openModal('transform')" class="btn-secondary text-xs w-full justify-start py-2.5">
                  <Shuffle :size="14" class="text-purple-400" />
                  Lakukan Transformasi Item
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 2. UPDATE HARGA MATERIAL TAB -->
      <div v-if="activeTab === 'price'" class="space-y-6">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Left: List history of price updates -->
          <div class="card lg:col-span-2 space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="text-base font-semibold text-white">Daftar Riwayat Update Harga</h3>
              <button @click="openModal('price')" class="btn-primary text-xs py-1.5 px-3">
                <Plus :size="13" /> Update Manual
              </button>
            </div>
            
            <div class="overflow-x-auto">
              <table class="w-full text-left text-sm">
                <thead>
                  <tr class="border-b border-surface-200 text-gray-500 text-xs">
                    <th class="pb-3">Kode Dokumen</th>
                    <th class="pb-3">Tanggal Input</th>
                    <th class="pb-3">Nama Barang</th>
                    <th class="pb-3 text-right">Harga Lama</th>
                    <th class="pb-3 text-right">Harga Baru</th>
                    <th class="pb-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-surface-200/50">
                  <tr v-for="update in store.priceUpdates" :key="update.id" class="table-row-hover">
                    <td class="py-3 font-medium text-white font-mono text-xs">{{ update.id }}</td>
                    <td class="py-3 text-gray-400 text-xs">{{ update.date }}</td>
                    <td class="py-3 text-gray-200">
                      <div class="text-sm font-medium">{{ getItemName(update.sku) }}</div>
                      <div class="text-[10px] text-gray-500 font-mono">{{ update.sku }}</div>
                    </td>
                    <td class="py-3 text-right font-mono text-gray-500">
                      Rp {{ update.oldPrice.toLocaleString('id-ID') }}
                    </td>
                    <td class="py-3 text-right font-semibold font-mono text-emerald-400">
                      Rp {{ update.newPrice.toLocaleString('id-ID') }}
                    </td>
                    <td class="py-3 text-center">
                      <span v-if="update.status === 'Posted'" class="badge badge-success text-[10px]">Posted</span>
                      <div v-else class="flex items-center justify-center gap-1.5">
                        <span class="badge badge-warning text-[10px]">Draft</span>
                        <button 
                          @click="store.postPriceUpdate(update.id); showToast('Sukses posting update harga!')"
                          class="p-1 text-xs text-emerald-400 hover:text-emerald-300 font-medium"
                          title="Posting Harga Baru ke Sistem"
                        >
                          Post
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Right: Excel download & upload simulation -->
          <div class="space-y-6">
            <div class="card space-y-4">
              <h3 class="text-sm font-semibold text-white">Import / Export Template Excel</h3>
              
              <!-- Download -->
              <div class="border border-surface-200 bg-surface-100/30 rounded-lg p-4 space-y-3">
                <div class="flex items-start gap-3">
                  <Download :size="16" class="text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 class="text-xs font-semibold text-white">Download Template Update</h4>
                    <p class="text-[11px] text-gray-500 mt-0.5">Dapatkan template Excel berisi daftar barang aktif untuk diubah harganya.</p>
                  </div>
                </div>
                <button @click="downloadTemplate" class="btn-secondary text-xs w-full py-2 justify-center">
                  <FileText :size="13" /> Download Template
                </button>
              </div>

              <!-- Upload simulator -->
              <div class="border-2 border-dashed border-surface-300 hover:border-emerald-500/40 rounded-lg p-5 text-center transition-all bg-surface-100/10 relative">
                <Upload :size="24" class="text-emerald-400 mx-auto mb-2" />
                <h4 class="text-xs font-semibold text-white">Upload Template Excel Terisi</h4>
                <p class="text-[10px] text-gray-500 mt-1">Simulasikan drop file xlsx/csv yang sudah Anda edit harganya di sini.</p>
                
                <input 
                  type="file" 
                  class="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                  @change="simulateExcelDrop" 
                  accept=".csv,.xlsx" 
                />
              </div>

              <!-- Simulating file list -->
              <div v-if="uploadState.fileUploaded" class="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3 space-y-2">
                <div class="flex items-center justify-between text-xs text-emerald-400 font-semibold">
                  <span>{{ uploadState.fileName }}</span>
                  <span>100%</span>
                </div>
                <p class="text-[10px] text-gray-400">Terbaca: 3 baris pembaruan harga material KSP.</p>
                <button @click="applyUploadedExcel" class="btn-primary text-[10px] py-1.5 w-full justify-center">
                  Terapkan Update Harga Excel
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. STOCK OPNAME TAB -->
      <div v-if="activeTab === 'opname'" class="space-y-6">
        <div class="card space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold text-white">Daftar Pemeriksaan Stok Fisik (Stock Opname)</h3>
            <button @click="openModal('opname')" class="btn-primary text-xs py-1.5 px-3">
              <Plus :size="13" /> Buat Stock Opname
            </button>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead>
                <tr class="border-b border-surface-200 text-gray-500 text-xs">
                  <th class="pb-3">No. Stock Opname</th>
                  <th class="pb-3">Tanggal Opname</th>
                  <th class="pb-3">Gudang</th>
                  <th class="pb-3">PIC Pemeriksa</th>
                  <th class="pb-3">Tipe Item</th>
                  <th class="pb-3 text-right">Total Item</th>
                  <th class="pb-3 text-center">Status</th>
                  <th class="pb-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-surface-200/50">
                <tr v-for="so in store.stockOpnames" :key="so.id" class="table-row-hover">
                  <td class="py-3 font-medium text-white font-mono text-xs">{{ so.id }}</td>
                  <td class="py-3 text-gray-400 text-xs">{{ so.date }}</td>
                  <td class="py-3 text-gray-200 text-xs">{{ so.warehouse }}</td>
                  <td class="py-3 text-gray-200 text-xs">{{ so.pic }}</td>
                  <td class="py-3 text-gray-400 text-xs">{{ so.itemType }}</td>
                  <td class="py-3 text-right font-mono text-xs text-gray-200 font-semibold">{{ so.details.length }} SKU</td>
                  <td class="py-3 text-center">
                    <span v-if="so.status === 'Posted'" class="badge badge-success text-[10px]">Posted</span>
                    <span v-else class="badge badge-warning text-[10px]">Draft (In Process)</span>
                  </td>
                  <td class="py-3 text-center">
                    <div class="flex items-center justify-center gap-2">
                      <button @click="viewDetails(so, 'opname')" class="text-xs text-emerald-400 hover:text-emerald-300">
                        Detail
                      </button>
                      <button 
                        v-if="so.status === 'In Process'"
                        @click="store.postStockOpname(so.id); showToast('Sukses posting Stock Opname!')"
                        class="text-xs bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-medium border border-emerald-500/20"
                      >
                        Post
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- 4. STOCK ADJUSTMENT TAB -->
      <div v-if="activeTab === 'adjustment'" class="space-y-6">
        <div class="card space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold text-white">Daftar Transaksi Penyesuaian Stok (Stock Adjustment)</h3>
            <button @click="openModal('adjustment')" class="btn-primary text-xs py-1.5 px-3">
              <Plus :size="13" /> Buat Penyesuaian
            </button>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead>
                <tr class="border-b border-surface-200 text-gray-500 text-xs">
                  <th class="pb-3">No. Adjustment</th>
                  <th class="pb-3">Tanggal Koreksi</th>
                  <th class="pb-3">Referensi Opname</th>
                  <th class="pb-3">Gudang</th>
                  <th class="pb-3">Tipe Mutasi</th>
                  <th class="pb-3">Alasan Koreksi</th>
                  <th class="pb-3 text-center">Status</th>
                  <th class="pb-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-surface-200/50">
                <tr v-for="sa in store.stockAdjustments" :key="sa.id" class="table-row-hover">
                  <td class="py-3 font-medium text-white font-mono text-xs">{{ sa.id }}</td>
                  <td class="py-3 text-gray-400 text-xs">{{ sa.date }}</td>
                  <td class="py-3 text-brand-300 font-mono text-xs">{{ sa.soRef || '-' }}</td>
                  <td class="py-3 text-gray-200 text-xs">{{ sa.warehouse }}</td>
                  <td class="py-3 text-gray-400 text-xs">{{ sa.mutationType }}</td>
                  <td class="py-3 text-gray-300 text-xs max-w-[150px] truncate" :title="sa.reason">{{ sa.reason }}</td>
                  <td class="py-3 text-center">
                    <span v-if="sa.status === 'Approved'" class="badge badge-success text-[10px]">Approved</span>
                    <span v-else-if="sa.status === 'Rejected'" class="badge badge-danger text-[10px]">Rejected</span>
                    <span v-else-if="sa.status === 'In Approval'" class="badge badge-warning text-[10px]">In Approval</span>
                    <span v-else-if="sa.status === 'Revised'" class="badge badge-danger text-[10px]">Revised (Perbaiki)</span>
                    <span v-else class="badge badge-neutral text-[10px]">In Process (Draft)</span>
                  </td>
                  <td class="py-3 text-center">
                    <div class="flex items-center justify-center gap-2">
                      <button @click="viewDetails(sa, 'adjustment')" class="text-xs text-emerald-400 hover:text-emerald-300">
                        Detail
                      </button>
                      <button 
                        v-if="sa.status === 'In Process' || sa.status === 'Revised'"
                        @click="store.sendAdjustmentApproval(sa.id); showToast('Dokumen Penyesuaian dikirim ke atasan untuk disetujui!')"
                        class="text-xs bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded font-medium border border-amber-500/20"
                      >
                        Send Approval
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- 5. TRANSFER WAREHOUSE TAB -->
      <div v-if="activeTab === 'transfer'" class="space-y-6">
        <div class="card space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold text-white">Mutasi & Pemindahan Gudang (Transfer Warehouse)</h3>
            <button @click="openModal('transfer')" class="btn-primary text-xs py-1.5 px-3">
              <Plus :size="13" /> Buat Transfer Gudang
            </button>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead>
                <tr class="border-b border-surface-200 text-gray-500 text-xs">
                  <th class="pb-3">No. Transfer</th>
                  <th class="pb-3">Tanggal Kirim</th>
                  <th class="pb-3">Gudang Asal</th>
                  <th class="pb-3">Gudang Tujuan</th>
                  <th class="pb-3">Catatan</th>
                  <th class="pb-3 text-right">Jumlah SKU</th>
                  <th class="pb-3 text-center">Status</th>
                  <th class="pb-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-surface-200/50">
                <tr v-for="tr in store.transfers" :key="tr.id" class="table-row-hover">
                  <td class="py-3 font-medium text-white font-mono text-xs">{{ tr.id }}</td>
                  <td class="py-3 text-gray-400 text-xs">{{ tr.date }}</td>
                  <td class="py-3 text-red-400 text-xs font-semibold">{{ tr.origin }}</td>
                  <td class="py-3 text-emerald-400 text-xs font-semibold">{{ tr.destination }}</td>
                  <td class="py-3 text-gray-300 text-xs max-w-[150px] truncate" :title="tr.notes">{{ tr.notes || '-' }}</td>
                  <td class="py-3 text-right font-mono text-xs text-gray-200">{{ tr.details.length }} SKU</td>
                  <td class="py-3 text-center">
                    <span v-if="tr.status === 'Posted'" class="badge badge-success text-[10px]">Posted</span>
                    <span v-else class="badge badge-warning text-[10px]">Draft</span>
                  </td>
                  <td class="py-3 text-center">
                    <div class="flex items-center justify-center gap-2">
                      <button @click="viewDetails(tr, 'transfer')" class="text-xs text-emerald-400 hover:text-emerald-300">
                        Detail
                      </button>
                      <button 
                        v-if="tr.status === 'In Process'"
                        @click="store.postTransfer(tr.id); showToast('Sukses posting pemindahan barang!')"
                        class="text-xs bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-medium border border-emerald-500/20"
                      >
                        Post
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- 6. TRANSFORM ITEM TAB -->
      <div v-if="activeTab === 'transform'" class="space-y-6">
        <div class="card space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold text-white">Daftar Transformasi & Pengolahan Daging (Transform Item)</h3>
            <button @click="openModal('transform')" class="btn-primary text-xs py-1.5 px-3">
              <Plus :size="13" /> Buat Transformasi
            </button>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
              <thead>
                <tr class="border-b border-surface-200 text-gray-500 text-xs">
                  <th class="pb-3">No. Transformasi</th>
                  <th class="pb-3">Tanggal Proses</th>
                  <th class="pb-3">Tipe</th>
                  <th class="pb-3">Gudang</th>
                  <th class="pb-3">Item Asal (Diolah)</th>
                  <th class="pb-3 text-right">Qty Asal</th>
                  <th class="pb-3 text-right">SKU Hasil</th>
                  <th class="pb-3 text-center">Status</th>
                  <th class="pb-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-surface-200/50">
                <tr v-for="tf in store.transforms" :key="tf.id" class="table-row-hover">
                  <td class="py-3 font-medium text-white font-mono text-xs">{{ tf.id }}</td>
                  <td class="py-3 text-gray-400 text-xs">{{ tf.date }}</td>
                  <td class="py-3 text-purple-400 text-xs font-medium">{{ tf.transformType }}</td>
                  <td class="py-3 text-gray-200 text-xs">{{ tf.warehouse }}</td>
                  <td class="py-3 text-gray-200 text-xs font-medium">{{ tf.sourceName }}</td>
                  <td class="py-3 text-right font-mono text-xs font-semibold text-red-400">{{ tf.sourceQty }} ekor/kg</td>
                  <td class="py-3 text-right font-mono text-xs text-emerald-400">{{ tf.details.length }} SKU</td>
                  <td class="py-3 text-center">
                    <span v-if="tf.status === 'Approved'" class="badge badge-success text-[10px]">Approved</span>
                    <span v-else-if="tf.status === 'Rejected'" class="badge badge-danger text-[10px]">Rejected</span>
                    <span v-else-if="tf.status === 'In Approval'" class="badge badge-warning text-[10px]">In Approval</span>
                    <span v-else-if="tf.status === 'Revised'" class="badge badge-danger text-[10px]">Revised</span>
                    <span v-else class="badge badge-neutral text-[10px]">Draft</span>
                  </td>
                  <td class="py-3 text-center">
                    <div class="flex items-center justify-center gap-2">
                      <button @click="viewDetails(tf, 'transform')" class="text-xs text-emerald-400 hover:text-emerald-300">
                        Detail
                      </button>
                      <button 
                        v-if="tf.status === 'In Process' || tf.status === 'Revised'"
                        @click="store.sendTransformApproval(tf.id); showToast('Dokumen Transformasi dikirim ke atasan untuk disetujui!')"
                        class="text-xs bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded font-medium border border-amber-500/20"
                      >
                        Send Approval
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- 7. APPROVAL HUB TAB -->
      <div v-if="activeTab === 'approval'" class="space-y-6">
        <div class="card space-y-4">
          <h3 class="text-base font-semibold text-white flex items-center gap-2">
            <CheckSquare :size="18" class="text-amber-400" />
            Persetujuan Dokumen Inventaris Tertunda (In Approval)
          </h3>
          <p class="text-xs text-gray-500">
            Halaman khusus manager untuk meninjau ajuan perbaikan stok (Stock Adjustment) atau formula transformasi daging (Transform Item).
          </p>

          <div v-if="pendingApprovalsCount === 0" class="flex flex-col items-center justify-center py-12 text-center text-gray-500 space-y-2">
            <Inbox :size="32" class="text-gray-600" />
            <p class="text-sm">Tidak ada dokumen inventaris yang perlu persetujuan saat ini.</p>
          </div>
          
          <div v-else class="space-y-4">
            <!-- Table for pending documents -->
            <div class="overflow-x-auto">
              <table class="w-full text-left text-sm">
                <thead>
                  <tr class="border-b border-surface-200 text-gray-500 text-xs">
                    <th class="pb-3">No. Dokumen</th>
                    <th class="pb-3">Tanggal Pengajuan</th>
                    <th class="pb-3">Jenis Transaksi</th>
                    <th class="pb-3">Gudang</th>
                    <th class="pb-3">Keterangan / Alasan</th>
                    <th class="pb-3 text-center">Aksi Tindakan</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-surface-200/50">
                  <!-- Stock Adjustment Pending -->
                  <tr v-for="sa in store.stockAdjustments.filter(a => a.status === 'In Approval')" :key="sa.id" class="table-row-hover">
                    <td class="py-3.5 font-mono text-xs text-white font-medium">{{ sa.id }}</td>
                    <td class="py-3.5 text-gray-400 text-xs">{{ sa.date }}</td>
                    <td class="py-3.5 text-amber-400 text-xs font-semibold">Stock Adjustment</td>
                    <td class="py-3.5 text-gray-200 text-xs">{{ sa.warehouse }}</td>
                    <td class="py-3.5 text-gray-300 text-xs max-w-[200px] truncate" :title="sa.reason">{{ sa.reason }}</td>
                    <td class="py-3.5 text-center">
                      <button @click="openApprovalReview(sa, 'adjustment')" class="btn-primary text-xs py-1 px-3 bg-amber-600 hover:bg-amber-500">
                        Review & Setujui
                      </button>
                    </td>
                  </tr>

                  <!-- Transform Item Pending -->
                  <tr v-for="tf in store.transforms.filter(t => t.status === 'In Approval')" :key="tf.id" class="table-row-hover">
                    <td class="py-3.5 font-mono text-xs text-white font-medium">{{ tf.id }}</td>
                    <td class="py-3.5 text-gray-400 text-xs">{{ tf.date }}</td>
                    <td class="py-3.5 text-purple-400 text-xs font-semibold">Transform Item</td>
                    <td class="py-3.5 text-gray-200 text-xs">{{ tf.warehouse }}</td>
                    <td class="py-3.5 text-gray-300 text-xs">
                      {{ tf.sourceName }} ({{ tf.sourceQty }} ekor/kg) menjadi {{ tf.details.length }} produk potongan
                    </td>
                    <td class="py-3.5 text-center">
                      <button @click="openApprovalReview(tf, 'transform')" class="btn-primary text-xs py-1 px-3 bg-amber-600 hover:bg-amber-500">
                        Review & Setujui
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

    </div>

    <!-- ──────── MODAL / FORM POPUPS (SIMULATIONS) ──────── -->

    <!-- BACKGROUND SHADE FOR MODALS -->
    <div 
      v-if="modalState.open"
      class="fixed inset-0 bg-surface/85 backdrop-blur-sm z-40 flex items-center justify-center p-4 overflow-y-auto"
      @click.self="closeModal"
    >
      <!-- MODAL WRAPPER -->
      <div class="bg-surface-50 border border-surface-200 w-full max-w-3xl rounded-xl p-6 shadow-2xl relative animate-fade-in my-8">
        
        <!-- Header -->
        <div class="flex items-center justify-between border-b border-surface-200 pb-4 mb-4">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <component :is="modalIcon" :size="18" class="text-emerald-400" />
            {{ modalState.title }}
          </h3>
          <button @click="closeModal" class="text-gray-500 hover:text-white text-lg">✕</button>
        </div>

        <!-- Validation error notification -->
        <div v-if="validationError" class="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg mb-4 text-xs flex items-center gap-2">
          <AlertCircle :size="14" />
          <span>{{ validationError }}</span>
        </div>

        <!-- FORM MODAL BODY -->
        <div class="space-y-4">
          
          <!-- A. MANUAL PRICE UPDATE FORM -->
          <div v-if="modalState.type === 'price'" class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs text-gray-400 mb-1.5 font-semibold">Pilih Barang SKU *</label>
              <select v-model="forms.price.sku" class="input-field">
                <option value="">-- Pilih Barang --</option>
                <option v-for="item in store.items" :key="item.sku" :value="item.sku">
                  {{ item.sku }} - {{ item.name }} (Lama: Rp {{ item.price.toLocaleString('id-ID') }})
                </option>
              </select>
            </div>
            <div>
              <label class="block text-xs text-gray-400 mb-1.5 font-semibold">Harga Baru (Rupiah) *</label>
              <input type="number" v-model.number="forms.price.price" class="input-field" placeholder="Masukkan nominal" />
            </div>
            <div>
              <label class="block text-xs text-gray-400 mb-1.5 font-semibold">Mulai Berlaku Tanggal *</label>
              <input type="date" v-model="forms.price.validFrom" class="input-field" />
            </div>
            <div>
              <label class="block text-xs text-gray-400 mb-1.5 font-semibold">Berakhir Tanggal *</label>
              <input type="date" v-model="forms.price.validTo" class="input-field" />
            </div>
            <div class="md:col-span-2">
              <label class="block text-xs text-gray-400 mb-1.5 font-semibold">Status Awal *</label>
              <div class="flex gap-4">
                <label class="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
                  <input type="radio" v-model="forms.price.status" value="In Process" class="text-emerald-500 focus:ring-0 bg-surface-100" />
                  Simpan Draft (In Process)
                </label>
                <label class="flex items-center gap-2 text-xs text-gray-300 cursor-pointer">
                  <input type="radio" v-model="forms.price.status" value="Posted" class="text-emerald-500 focus:ring-0 bg-surface-100" />
                  Posting Langsung (Posted)
                </label>
              </div>
            </div>
          </div>

          <!-- B. STOCK OPNAME FORM -->
          <div v-if="modalState.type === 'opname'" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label class="block text-xs text-gray-400 mb-1.5 font-semibold">Gudang Penyimpanan *</label>
                <select v-model="forms.opname.warehouse" class="input-field">
                  <option value="">-- Pilih Gudang --</option>
                  <option v-for="w in store.warehouses" :key="w" :value="w">{{ w }}</option>
                </select>
              </div>
              <div>
                <label class="block text-xs text-gray-400 mb-1.5 font-semibold">Tipe Kelompok Item *</label>
                <select v-model="forms.opname.itemType" class="input-field" @change="opnameTypeChange">
                  <option value="">-- Pilih Tipe --</option>
                  <option value="Bahan Baku">Bahan Baku</option>
                  <option value="Produk Jadi">Produk Jadi</option>
                  <option value="Sampingan">Sampingan</option>
                </select>
              </div>
              <div>
                <label class="block text-xs text-gray-400 mb-1.5 font-semibold">PIC Pemeriksa Fisik *</label>
                <select v-model="forms.opname.pic" class="input-field">
                  <option value="">-- Pilih PIC --</option>
                  <option v-for="p in store.pics" :key="p" :value="p">{{ p }}</option>
                </select>
              </div>
              <div class="md:col-span-3">
                <label class="block text-xs text-gray-400 mb-1.5 font-semibold">Catatan Opname</label>
                <input type="text" v-model="forms.opname.notes" class="input-field" placeholder="Keterangan tambahan (misal: cuaca, kondisi freezer)" />
              </div>
            </div>

            <!-- OPNAME ITEM DETAIL TABLE -->
            <div v-if="forms.opname.details.length > 0" class="border border-surface-200 rounded-lg overflow-hidden mt-4">
              <div class="bg-surface-100 p-2.5 px-4 text-xs font-semibold text-gray-400 border-b border-surface-200">
                Pencatatan Fisik vs Sistem (Kalkulasi Otomatis Selisih)
              </div>
              <table class="w-full text-left text-xs">
                <thead>
                  <tr class="bg-surface-50 border-b border-surface-200 text-gray-500 font-semibold">
                    <th class="p-2.5">SKU / Nama Barang</th>
                    <th class="p-2.5 text-right">Stok Sistem</th>
                    <th class="p-2.5 text-center w-28">Stok Fisik *</th>
                    <th class="p-2.5 text-right w-24">Selisih</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-surface-200/50">
                  <tr v-for="(d, idx) in forms.opname.details" :key="d.sku">
                    <td class="p-2.5">
                      <span class="text-white font-medium block">{{ d.name }}</span>
                      <span class="text-gray-500 font-mono text-[10px]">{{ d.sku }}</span>
                    </td>
                    <td class="p-2.5 text-right font-mono font-semibold text-gray-300">{{ d.systemStock }}</td>
                    <td class="p-2.5 text-center">
                      <input 
                        type="number" 
                        v-model.number="d.physicalStock" 
                        class="w-full text-center px-1.5 py-1 bg-surface-150 border border-surface-300 rounded font-bold text-white text-xs font-mono" 
                      />
                    </td>
                    <td class="p-2.5 text-right font-mono font-bold" :class="getDiffColor(d.physicalStock - d.systemStock)">
                      {{ (d.physicalStock - d.systemStock) > 0 ? '+' : '' }}{{ d.physicalStock - d.systemStock }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- C. STOCK ADJUSTMENT FORM -->
          <div v-if="modalState.type === 'adjustment'" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs text-gray-400 mb-1.5 font-semibold">Gudang Koreksi *</label>
                <select v-model="forms.adjustment.warehouse" class="input-field" @change="adjWarehouseOrOpnameChange">
                  <option value="">-- Pilih Gudang --</option>
                  <option v-for="w in store.warehouses" :key="w" :value="w">{{ w }}</option>
                </select>
              </div>
              <div>
                <label class="block text-xs text-gray-400 mb-1.5 font-semibold">Tipe Koreksi Mutasi *</label>
                <select v-model="forms.adjustment.mutationType" class="input-field">
                  <option value="">-- Pilih Tipe --</option>
                  <option value="Penyesuaian Opname">Penyesuaian Opname (Dari Stock Opname)</option>
                  <option value="Koreksi Selisih Manual">Koreksi Selisih Manual (Kehilangan / Rusak)</option>
                </select>
              </div>
              <div>
                <label class="block text-xs text-gray-400 mb-1.5 font-semibold">Hubungkan Ke Referensi Stock Opname</label>
                <select v-model="forms.adjustment.soRef" class="input-field" @change="adjOpnameChange">
                  <option value="">-- Pilih Berkas Opname (Posted) --</option>
                  <option 
                    v-for="so in store.stockOpnames.filter(s => s.status === 'Posted' && s.warehouse === forms.adjustment.warehouse)" 
                    :key="so.id" 
                    :value="so.id"
                  >
                    {{ so.id }} ({{ so.date }}) - {{ so.itemType }}
                  </option>
                </select>
              </div>
              <div>
                <label class="block text-xs text-gray-400 mb-1.5 font-semibold">Alasan Penyesuaian Utama *</label>
                <input type="text" v-model="forms.adjustment.reason" class="input-field" placeholder="Contoh: Susut beku cold storage, kehilangan barang" />
              </div>
              <div class="md:col-span-2">
                <label class="block text-xs text-gray-400 mb-1.5 font-semibold">Catatan Internal / Tambahan</label>
                <input type="text" v-model="forms.adjustment.notes" class="input-field" placeholder="Keterangan alur pembukuan adjustment" />
              </div>
            </div>

            <!-- MANUAL ENTRY ITEMS FOR ADJ IF NO REF -->
            <div v-if="!forms.adjustment.soRef" class="flex justify-end mt-2">
              <button @click="addAdjRow" class="btn-secondary text-[11px] py-1">
                + Tambah Item Manual
              </button>
            </div>

            <!-- ADJUSTMENT DETAIL TABLE -->
            <div v-if="forms.adjustment.details.length > 0" class="border border-surface-200 rounded-lg overflow-hidden mt-4">
              <div class="bg-surface-100 p-2.5 px-4 text-xs font-semibold text-gray-400 border-b border-surface-200">
                Detil Penyesuaian Barang
              </div>
              <table class="w-full text-left text-xs">
                <thead>
                  <tr class="bg-surface-50 border-b border-surface-200 text-gray-500 font-semibold">
                    <th class="p-2.5">SKU / Nama Barang</th>
                    <th class="p-2.5 text-right w-24">Stok Awal</th>
                    <th class="p-2.5 text-center w-28">Stok Akhir *</th>
                    <th class="p-2.5 text-right w-24">Jumlah Koreksi</th>
                    <th class="p-2.5 w-48">Alasan Spesifik Item *</th>
                    <th v-if="!forms.adjustment.soRef" class="p-2.5 text-center w-12">Hapus</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-surface-200/50">
                  <tr v-for="(d, idx) in forms.adjustment.details" :key="idx">
                    <td class="p-2.5">
                      <select 
                        v-if="!forms.adjustment.soRef" 
                        v-model="d.sku" 
                        class="w-full p-1 bg-surface-150 border border-surface-300 rounded text-xs text-white"
                        @change="adjItemRowChange(idx)"
                      >
                        <option value="">-- Pilih Item --</option>
                        <option v-for="item in store.items" :key="item.sku" :value="item.sku">{{ item.sku }} - {{ item.name }}</option>
                      </select>
                      <div v-else>
                        <span class="text-white font-medium block">{{ d.name }}</span>
                        <span class="text-gray-500 font-mono text-[10px]">{{ d.sku }}</span>
                      </div>
                    </td>
                    <td class="p-2.5 text-right font-mono text-gray-400">{{ d.systemStock }}</td>
                    <td class="p-2.5 text-center">
                      <input 
                        type="number" 
                        v-model.number="d.finalStock" 
                        class="w-full text-center px-1.5 py-1 bg-surface-150 border border-surface-300 rounded font-bold text-white text-xs font-mono" 
                      />
                    </td>
                    <td class="p-2.5 text-right font-mono font-bold" :class="getDiffColor(d.finalStock - d.systemStock)">
                      {{ (d.finalStock - d.systemStock) > 0 ? '+' : '' }}{{ d.finalStock - d.systemStock }}
                    </td>
                    <td class="p-2.5">
                      <input 
                        type="text" 
                        v-model="d.itemReason" 
                        class="w-full p-1 bg-surface-150 border border-surface-300 rounded text-xs text-white" 
                        placeholder="Alasan (wajib)" 
                      />
                    </td>
                    <td v-if="!forms.adjustment.soRef" class="p-2.5 text-center">
                      <button @click="removeAdjRow(idx)" class="text-red-400 hover:text-red-300 text-xs">✕</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- D. TRANSFER WAREHOUSE FORM -->
          <div v-if="modalState.type === 'transfer'" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs text-gray-400 mb-1.5 font-semibold">Gudang Asal *</label>
                <select v-model="forms.transfer.origin" class="input-field">
                  <option value="">-- Pilih Gudang --</option>
                  <option v-for="w in store.warehouses" :key="w" :value="w">{{ w }}</option>
                </select>
              </div>
              <div>
                <label class="block text-xs text-gray-400 mb-1.5 font-semibold">Gudang Tujuan *</label>
                <select v-model="forms.transfer.destination" class="input-field">
                  <option value="">-- Pilih Gudang --</option>
                  <option v-for="w in store.warehouses" :key="w" :value="w">{{ w }}</option>
                </select>
              </div>
              <div class="md:col-span-2">
                <label class="block text-xs text-gray-400 mb-1.5 font-semibold">Catatan Pengiriman</label>
                <input type="text" v-model="forms.transfer.notes" class="input-field" placeholder="Keterangan alur pemindahan fisik" />
              </div>
            </div>

            <!-- TRANSFER DETAIL TABLE -->
            <div class="flex justify-between items-center mt-4 mb-2">
              <h4 class="text-xs font-semibold text-gray-400">Daftar Barang Yang Dipindahkan</h4>
              <button @click="addTransferRow" class="btn-secondary text-[11px] py-1">
                + Tambah Baris Barang
              </button>
            </div>
            
            <div class="border border-surface-200 rounded-lg overflow-hidden">
              <table class="w-full text-left text-xs">
                <thead>
                  <tr class="bg-surface-50 border-b border-surface-200 text-gray-500 font-semibold">
                    <th class="p-2.5">Pilih Item KSP *</th>
                    <th class="p-2.5 text-right w-32">Stok Sistem Aktif</th>
                    <th class="p-2.5 text-center w-32">Qty Dipindahkan *</th>
                    <th class="p-2.5 text-center w-12">Hapus</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-surface-200/50">
                  <tr v-for="(d, idx) in forms.transfer.details" :key="idx">
                    <td class="p-2.5">
                      <select 
                        v-model="d.sku" 
                        class="w-full p-1 bg-surface-150 border border-surface-300 rounded text-xs text-white"
                        @change="transferItemRowChange(idx)"
                      >
                        <option value="">-- Pilih Item --</option>
                        <option v-for="item in store.items" :key="item.sku" :value="item.sku">{{ item.sku }} - {{ item.name }}</option>
                      </select>
                    </td>
                    <td class="p-2.5 text-right font-mono text-gray-400 font-semibold">
                      {{ getSystemStockForSku(d.sku) }}
                    </td>
                    <td class="p-2.5 text-center">
                      <input 
                        type="number" 
                        v-model.number="d.qty" 
                        class="w-24 text-center px-1.5 py-1 bg-surface-150 border border-surface-300 rounded font-bold text-white text-xs font-mono" 
                      />
                    </td>
                    <td class="p-2.5 text-center">
                      <button @click="removeTransferRow(idx)" class="text-red-400 hover:text-red-300 text-xs">✕</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- E. TRANSFORM ITEM FORM -->
          <div v-if="modalState.type === 'transform'" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs text-gray-400 mb-1.5 font-semibold">Gudang Produksi/Proses *</label>
                <select v-model="forms.transform.warehouse" class="input-field">
                  <option value="">-- Pilih Gudang --</option>
                  <option v-for="w in store.warehouses" :key="w" :value="w">{{ w }}</option>
                </select>
              </div>
              <div>
                <label class="block text-xs text-gray-400 mb-1.5 font-semibold">Tipe Formula Transformasi *</label>
                <select v-model="forms.transform.transformType" class="input-field" @change="transformTypeChange">
                  <option value="Dekomposisi Karkas">Dekomposisi Karkas (1 Karkas -> Fillet + Paha + Sayap)</option>
                  <option value="Lainnya">Pengolahan Lainnya (Input manual hasil potongan)</option>
                </select>
              </div>
              <div>
                <label class="block text-xs text-gray-400 mb-1.5 font-semibold">Item Sumber (Bahan Baku) *</label>
                <select v-model="forms.transform.sourceSku" class="input-field" @change="transformSourceChange">
                  <option value="">-- Pilih Item Sumber --</option>
                  <option v-for="item in store.items" :key="item.sku" :value="item.sku">{{ item.sku }} - {{ item.name }}</option>
                </select>
              </div>
              <div>
                <label class="block text-xs text-gray-400 mb-1.5 font-semibold">Kuantitas Diolah (Bahan Baku) *</label>
                <div class="flex items-center gap-2">
                  <input type="number" v-model.number="forms.transform.sourceQty" class="input-field font-mono" placeholder="Masukkan jumlah" />
                  <span class="text-xs text-gray-500 font-bold shrink-0">{{ getUnitForSku(forms.transform.sourceSku) }}</span>
                </div>
              </div>
              <div class="md:col-span-2">
                <label class="block text-xs text-gray-400 mb-1.5 font-semibold">Catatan Keterangan</label>
                <input type="text" v-model="forms.transform.notes" class="input-field" placeholder="Contoh: Pemecahan karkas freezer C1 untuk pesanan resto" />
              </div>
            </div>

            <!-- TRANSFORM DETAILS -->
            <div class="flex justify-between items-center mt-4 mb-2">
              <h4 class="text-xs font-semibold text-gray-400">Hasil Potongan / Output Transformasi</h4>
              <button @click="addTransformRow" class="btn-secondary text-[11px] py-1">
                + Tambah Hasil Pemotongan
              </button>
            </div>

            <div class="border border-surface-200 rounded-lg overflow-hidden">
              <table class="w-full text-left text-xs">
                <thead>
                  <tr class="bg-surface-50 border-b border-surface-200 text-gray-500 font-semibold">
                    <th class="p-2.5">Pilih Item Hasil (Output) *</th>
                    <th class="p-2.5 text-center w-32">Kuantitas Hasil *</th>
                    <th class="p-2.5 w-48">Keterangan Spesifik</th>
                    <th class="p-2.5 text-center w-12">Hapus</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-surface-200/50">
                  <tr v-for="(d, idx) in forms.transform.details" :key="idx">
                    <td class="p-2.5">
                      <select 
                        v-model="d.sku" 
                        class="w-full p-1 bg-surface-150 border border-surface-300 rounded text-xs text-white"
                        @change="transformItemRowChange(idx)"
                      >
                        <option value="">-- Pilih Item --</option>
                        <option v-for="item in store.items" :key="item.sku" :value="item.sku">{{ item.sku }} - {{ item.name }}</option>
                      </select>
                    </td>
                    <td class="p-2.5 text-center">
                      <div class="flex items-center gap-1">
                        <input 
                          type="number" 
                          v-model.number="d.qty" 
                          class="w-20 text-center px-1.5 py-1 bg-surface-150 border border-surface-300 rounded font-bold text-white text-xs font-mono" 
                        />
                        <span class="text-[10px] text-gray-500">{{ getUnitForSku(d.sku) }}</span>
                      </div>
                    </td>
                    <td class="p-2.5">
                      <input 
                        type="text" 
                        v-model="d.itemNotes" 
                        class="w-full p-1 bg-surface-150 border border-surface-300 rounded text-xs text-white" 
                        placeholder="Keterangan (misal: bagian sayap utuh)" 
                      />
                    </td>
                    <td class="p-2.5 text-center">
                      <button @click="removeTransformRow(idx)" class="text-red-400 hover:text-red-300 text-xs">✕</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- F. APPROVAL ACTION FORM (MANAGER POPUP) -->
          <div v-if="modalState.type === 'approval-review'" class="space-y-4">
            
            <!-- Target information card -->
            <div class="bg-surface-100 border border-surface-200 rounded-lg p-4 grid grid-cols-2 gap-y-3 gap-x-6 text-xs">
              <div>
                <span class="text-gray-500 block">No. Transaksi</span>
                <span class="text-white font-mono font-bold">{{ forms.approvalReview.record.id }}</span>
              </div>
              <div>
                <span class="text-gray-500 block">Pengaju</span>
                <span class="text-white font-semibold">Staff Inventaris</span>
              </div>
              <div>
                <span class="text-gray-500 block">Tanggal Pengajuan</span>
                <span class="text-white font-mono">{{ forms.approvalReview.record.date }}</span>
              </div>
              <div>
                <span class="text-gray-500 block">Lokasi Gudang</span>
                <span class="text-white font-medium">{{ forms.approvalReview.record.warehouse }}</span>
              </div>
              <div class="col-span-2 border-t border-surface-200/50 pt-2">
                <span class="text-gray-500 block">Keterangan / Alasan Utama</span>
                <span class="text-gray-200">{{ forms.approvalReview.record.reason || forms.approvalReview.record.notes }}</span>
              </div>
            </div>

            <!-- Item Table Detail inside review -->
            <h4 class="text-xs font-semibold text-gray-400 mt-4">Detil Barang Untuk Diverifikasi</h4>
            <div class="border border-surface-200 rounded-lg overflow-hidden">
              <table class="w-full text-left text-xs">
                <!-- If Adjustment -->
                <thead v-if="forms.approvalReview.type === 'adjustment'">
                  <tr class="bg-surface-150 border-b border-surface-200 text-gray-500">
                    <th class="p-2.5">SKU / Nama Barang</th>
                    <th class="p-2.5 text-right w-24">Stok Awal</th>
                    <th class="p-2.5 text-right w-24">Stok Akhir</th>
                    <th class="p-2.5 text-right w-24">Koreksi</th>
                    <th class="p-2.5 w-44">Alasan Khusus</th>
                  </tr>
                </thead>
                <tbody v-if="forms.approvalReview.type === 'adjustment'" class="divide-y divide-surface-200/50">
                  <tr v-for="d in forms.approvalReview.record.details" :key="d.sku">
                    <td class="p-2.5">
                      <span class="text-white font-semibold block">{{ d.name }}</span>
                      <span class="text-gray-500 font-mono text-[10px]">{{ d.sku }}</span>
                    </td>
                    <td class="p-2.5 text-right font-mono text-gray-400">{{ d.systemStock }}</td>
                    <td class="p-2.5 text-right font-mono text-white font-bold">{{ d.finalStock }}</td>
                    <td class="p-2.5 text-right font-mono font-bold" :class="getDiffColor(d.qtyAdjustment)">
                      {{ d.qtyAdjustment > 0 ? '+' : '' }}{{ d.qtyAdjustment }}
                    </td>
                    <td class="p-2.5 text-gray-400 text-xs">{{ d.itemReason }}</td>
                  </tr>
                </tbody>

                <!-- If Transform -->
                <thead v-if="forms.approvalReview.type === 'transform'">
                  <tr class="bg-surface-150 border-b border-surface-200 text-gray-500">
                    <th class="p-2.5">Output Hasil Pemotongan</th>
                    <th class="p-2.5 text-right w-32">Kuantitas Hasil</th>
                    <th class="p-2.5 w-56">Catatan Detil</th>
                  </tr>
                </thead>
                <tbody v-if="forms.approvalReview.type === 'transform'" class="divide-y divide-surface-200/50">
                  <!-- Source row header -->
                  <tr class="bg-red-500/5">
                    <td class="p-2.5 text-red-400 font-bold">
                      [DIOLAH] {{ forms.approvalReview.record.sourceName }}
                    </td>
                    <td class="p-2.5 text-right font-mono font-bold text-red-400">
                      -{{ forms.approvalReview.record.sourceQty }}
                    </td>
                    <td class="p-2.5 text-red-400/80 text-xs">Bahan baku dikurangi dari stok</td>
                  </tr>
                  <!-- Output rows -->
                  <tr v-for="d in forms.approvalReview.record.details" :key="d.sku">
                    <td class="p-2.5">
                      <span class="text-emerald-400 font-medium block">{{ d.name }}</span>
                      <span class="text-gray-500 font-mono text-[10px]">{{ d.sku }}</span>
                    </td>
                    <td class="p-2.5 text-right font-mono text-emerald-400 font-bold">+{{ d.qty }}</td>
                    <td class="p-2.5 text-gray-400 text-xs">{{ d.itemNotes }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- Approval comments -->
            <div class="space-y-1.5 mt-4">
              <label class="block text-xs text-gray-400 font-semibold">Tanggapan / Catatan Manager *</label>
              <textarea 
                v-model="forms.approvalReview.comment" 
                class="input-field min-h-[70px] text-xs py-2" 
                placeholder="Tuliskan catatan alasan persetujuan, penolakan, atau instruksi revisi..."
              ></textarea>
            </div>
          </div>

          <!-- G. DETIL HISTORY POPUP -->
          <div v-if="modalState.type === 'details'" class="space-y-4">
            <!-- Header detail fields -->
            <div class="bg-surface-100 border border-surface-200 rounded-lg p-4 grid grid-cols-2 gap-y-3 gap-x-6 text-xs">
              <div>
                <span class="text-gray-500 block">No. Bukti</span>
                <span class="text-white font-mono font-bold">{{ selectedDetail.id }}</span>
              </div>
              <div>
                <span class="text-gray-500 block">Tanggal Transaksi</span>
                <span class="text-white font-mono">{{ selectedDetail.date }}</span>
              </div>
              <div>
                <span class="text-gray-500 block">Status Transaksi</span>
                <div>
                  <span v-if="selectedDetail.status === 'Posted' || selectedDetail.status === 'Approved'" class="badge badge-success text-[10px]">Posted / Approved</span>
                  <span v-else-if="selectedDetail.status === 'In Approval'" class="badge badge-warning text-[10px]">In Approval</span>
                  <span v-else-if="selectedDetail.status === 'Revised'" class="badge badge-danger text-[10px]">Revised</span>
                  <span v-else-if="selectedDetail.status === 'Rejected'" class="badge badge-danger text-[10px]">Rejected</span>
                  <span v-else class="badge badge-neutral text-[10px]">Draft</span>
                </div>
              </div>
              <div v-if="selectedDetail.warehouse">
                <span class="text-gray-500 block">Gudang</span>
                <span class="text-white font-medium">{{ selectedDetail.warehouse }}</span>
              </div>
              <!-- Unique field for Transfer -->
              <div v-if="selectedDetail.origin">
                <span class="text-gray-500 block">Gudang Asal</span>
                <span class="text-red-400 font-semibold">{{ selectedDetail.origin }}</span>
              </div>
              <div v-if="selectedDetail.destination">
                <span class="text-gray-500 block">Gudang Tujuan</span>
                <span class="text-emerald-400 font-semibold">{{ selectedDetail.destination }}</span>
              </div>
              <!-- Unique field for Transform -->
              <div v-if="selectedDetail.sourceSku">
                <span class="text-gray-500 block">Item Sumber (Bahan Baku)</span>
                <span class="text-white font-medium">{{ selectedDetail.sourceName }} ({{ selectedDetail.sourceSku }})</span>
              </div>
              <div v-if="selectedDetail.sourceQty">
                <span class="text-gray-500 block">Jumlah Olah</span>
                <span class="text-red-400 font-bold font-mono">{{ selectedDetail.sourceQty }}</span>
              </div>
              
              <div class="col-span-2 border-t border-surface-200/50 pt-2">
                <span class="text-gray-500 block">Catatan / Keterangan</span>
                <span class="text-gray-200">{{ selectedDetail.notes || selectedDetail.reason || '-' }}</span>
              </div>

              <!-- Rejection or Revise message -->
              <div v-if="selectedDetail.rejectReason" class="col-span-2 bg-red-500/10 border border-red-500/20 text-red-400 p-2.5 rounded text-xs mt-1">
                <strong>Alasan Reject Manager:</strong> {{ selectedDetail.rejectReason }}
              </div>
              <div v-if="selectedDetail.reviseReason" class="col-span-2 bg-amber-500/10 border border-amber-500/20 text-amber-400 p-2.5 rounded text-xs mt-1">
                <strong>Catatan Revisi Manager:</strong> {{ selectedDetail.reviseReason }}
              </div>
            </div>

            <!-- Table -->
            <h4 class="text-xs font-semibold text-gray-400 mt-4">Detil Item Dokumen</h4>
            <div class="border border-surface-200 rounded-lg overflow-hidden">
              <table class="w-full text-left text-xs">
                <thead>
                  <tr class="bg-surface-150 border-b border-surface-200 text-gray-500 font-semibold">
                    <th class="p-2.5">Item Barang</th>
                    <th v-if="selectedDetailType === 'opname' || selectedDetailType === 'adjustment'" class="p-2.5 text-right w-24">Stok Sistem</th>
                    <th v-if="selectedDetailType === 'opname'" class="p-2.5 text-right w-24">Stok Fisik</th>
                    <th v-if="selectedDetailType === 'adjustment'" class="p-2.5 text-right w-24">Stok Akhir</th>
                    <th v-if="selectedDetailType === 'transfer' || selectedDetailType === 'transform'" class="p-2.5 text-right w-24">Kuantitas</th>
                    <th v-if="selectedDetailType === 'opname' || selectedDetailType === 'adjustment'" class="p-2.5 text-right w-24">Selisih</th>
                    <th v-if="selectedDetailType === 'adjustment' || selectedDetailType === 'transform'" class="p-2.5 w-44">Keterangan</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-surface-200/50">
                  <tr v-for="d in selectedDetail.details" :key="d.sku">
                    <td class="p-2.5">
                      <span class="text-white font-medium block">{{ d.name }}</span>
                      <span class="text-gray-500 font-mono text-[10px]">{{ d.sku }}</span>
                    </td>
                    
                    <!-- systemStock -->
                    <td v-if="selectedDetailType === 'opname' || selectedDetailType === 'adjustment'" class="p-2.5 text-right font-mono text-gray-400">
                      {{ d.systemStock }}
                    </td>
                    
                    <!-- physicalStock / finalStock -->
                    <td v-if="selectedDetailType === 'opname'" class="p-2.5 text-right font-mono text-white font-bold">
                      {{ d.physicalStock }}
                    </td>
                    <td v-if="selectedDetailType === 'adjustment'" class="p-2.5 text-right font-mono text-white font-bold">
                      {{ d.finalStock }}
                    </td>
                    
                    <!-- qty for transfer / transform -->
                    <td v-if="selectedDetailType === 'transfer' || selectedDetailType === 'transform'" class="p-2.5 text-right font-mono text-white font-bold">
                      {{ d.qty }}
                    </td>

                    <!-- diff / qtyAdjustment -->
                    <td v-if="selectedDetailType === 'opname'" class="p-2.5 text-right font-mono font-bold" :class="getDiffColor(d.diff)">
                      {{ d.diff > 0 ? '+' : '' }}{{ d.diff }}
                    </td>
                    <td v-if="selectedDetailType === 'adjustment'" class="p-2.5 text-right font-mono font-bold" :class="getDiffColor(d.qtyAdjustment)">
                      {{ d.qtyAdjustment > 0 ? '+' : '' }}{{ d.qtyAdjustment }}
                    </td>

                    <!-- reason / notes -->
                    <td v-if="selectedDetailType === 'adjustment'" class="p-2.5 text-gray-400 text-xs">
                      {{ d.itemReason }}
                    </td>
                    <td v-if="selectedDetailType === 'transform'" class="p-2.5 text-gray-400 text-xs">
                      {{ d.itemNotes }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

        </div>

        <!-- FORM ACTION BUTTONS -->
        <div class="flex items-center justify-end gap-2 border-t border-surface-200 pt-4 mt-6">
          <button @click="closeModal" class="btn-secondary text-xs">
            Batal / Tutup
          </button>
          
          <!-- If manual Price Update form -->
          <button v-if="modalState.type === 'price'" @click="submitPriceForm" class="btn-primary text-xs bg-emerald-600 hover:bg-emerald-500">
            Simpan Pembaruan
          </button>

          <!-- If Stock Opname form -->
          <button v-if="modalState.type === 'opname'" @click="submitOpnameForm('In Process')" class="btn-secondary text-xs border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/10">
            Simpan Draf
          </button>
          <button v-if="modalState.type === 'opname'" @click="submitOpnameForm('Posted')" class="btn-primary text-xs bg-emerald-600 hover:bg-emerald-500">
            Post Opname
          </button>

          <!-- If Stock Adjustment form -->
          <button v-if="modalState.type === 'adjustment'" @click="submitAdjustmentForm('In Process')" class="btn-secondary text-xs text-amber-400 border-amber-500/20 hover:bg-amber-500/10">
            Simpan Draf
          </button>
          <button v-if="modalState.type === 'adjustment'" @click="submitAdjustmentForm('In Approval')" class="btn-primary text-xs bg-amber-600 hover:bg-amber-500">
            Kirim Persetujuan
          </button>

          <!-- If Transfer Warehouse form -->
          <button v-if="modalState.type === 'transfer'" @click="submitTransferForm('In Process')" class="btn-secondary text-xs text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/10">
            Simpan Draf
          </button>
          <button v-if="modalState.type === 'transfer'" @click="submitTransferForm('Posted')" class="btn-primary text-xs bg-emerald-600 hover:bg-emerald-500">
            Post Transfer
          </button>

          <!-- If Transform Item form -->
          <button v-if="modalState.type === 'transform'" @click="submitTransformForm('In Process')" class="btn-secondary text-xs text-purple-400 border-purple-500/20 hover:bg-purple-500/10">
            Simpan Draf
          </button>
          <button v-if="modalState.type === 'transform'" @click="submitTransformForm('In Approval')" class="btn-primary text-xs bg-purple-600 hover:bg-purple-500">
            Kirim Persetujuan
          </button>

          <!-- If Approval Review form (Manager actions) -->
          <div v-if="modalState.type === 'approval-review'" class="flex gap-2">
            <button @click="submitApprovalResult(false)" class="btn-secondary text-xs text-red-400 border-red-500/20 hover:bg-red-500/10">
              Tolak / Minta Revisi
            </button>
            <button @click="submitApprovalResult(true)" class="btn-primary text-xs bg-emerald-600 hover:bg-emerald-500">
              Setujui (Approve)
            </button>
          </div>
        </div>

      </div>
    </div>

    <!-- TOAST NOTIFICATION -->
    <div 
      v-if="toast.show" 
      class="fixed bottom-5 right-5 bg-surface-50 border-l-4 border-emerald-500 border border-surface-200 text-white rounded-lg p-3 px-5 shadow-2xl flex items-center gap-3 z-50 animate-slide-in"
    >
      <CheckCircle2 :size="16" class="text-emerald-400" />
      <span class="text-xs font-semibold">{{ toast.message }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { 
  Package, Plus, Search, Download, Upload, FileText, CheckCircle2, XCircle, 
  AlertCircle, RefreshCw, Sliders, Shuffle, Settings, Bot, ArrowLeftRight, 
  User, Calendar, ChevronRight, TrendingUp, ShoppingCart, BookOpen, Factory, 
  CheckSquare, BarChart3, Database, Inbox 
} from 'lucide-vue-next'
import { useInventoryStore } from '@/stores/inventory'

const store = useInventoryStore()

// ── NAVIGATION TABS ──────────────────────────────────────────────────────────
const tabs = [
  { id: 'dashboard', label: 'Ringkasan',      icon: BarChart3     },
  { id: 'price',     label: 'Update Harga',   icon: ShoppingCart  },
  { id: 'opname',    label: 'Stock Opname',   icon: CheckSquare   },
  { id: 'adjustment',label: 'Penyesuaian',    icon: Sliders       },
  { id: 'transfer',  label: 'Transfer Gudang',icon: ArrowLeftRight},
  { id: 'transform', label: 'Transformasi',   icon: Shuffle       },
  { id: 'approval',  label: 'Persetujuan',    icon: Factory       }
]
const activeTab = ref('dashboard')

// ── APP STATES ───────────────────────────────────────────────────────────────
const toast = reactive({
  show: false,
  message: ''
})

function showToast(msg: string) {
  toast.message = msg
  toast.show = true
  setTimeout(() => {
    toast.show = false
  }, 4000)
}

// Stats & Critical stock counts
const criticalStockCount = computed(() => 
  store.items.filter(item => item.stock <= item.minStock).length
)

const pendingApprovalsCount = computed(() => {
  const saPending = store.stockAdjustments.filter(a => a.status === 'In Approval').length
  const tfPending = store.transforms.filter(t => t.status === 'In Approval').length
  return saPending + tfPending
})

function getItemName(sku: string) {
  const item = store.items.find(i => i.sku === sku)
  return item ? item.name : sku
}

function getSystemStockForSku(sku: string) {
  const item = store.items.find(i => i.sku === sku)
  return item ? `${item.stock} ${item.unit}` : '0'
}

function getUnitForSku(sku: string) {
  const item = store.items.find(i => i.sku === sku)
  return item ? item.unit : ''
}

function getDiffColor(diff: number) {
  if (diff > 0) return 'text-emerald-400'
  if (diff < 0) return 'text-red-400'
  return 'text-gray-500'
}

// ── EXCEL SIMULATOR STATES ───────────────────────────────────────────────────
const uploadState = reactive({
  fileUploaded: false,
  fileName: '',
})

function downloadTemplate() {
  // Simulates downloading a template file
  const csvContent = "data:text/csv;charset=utf-8,SKU,Nama Barang,Harga Baru,Valid Dari (YYYY-MM-DD),Valid Sampai (YYYY-MM-DD)\n"
    + store.items.map(i => `${i.sku},${i.name},${i.price},2026-06-15,2026-07-15`).join("\n")
  
  const encodedUri = encodeURI(csvContent)
  const link = document.createElement("a")
  link.setAttribute("href", encodedUri)
  link.setAttribute("download", "KSP_Template_Update_Harga_Material.csv")
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  showToast("Unduhan berhasil! Silakan perbarui harga di file CSV tersebut.")
}

function simulateExcelDrop(event: Event) {
  const target = event.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    const file = target.files[0]
    uploadState.fileName = file.name
    uploadState.fileUploaded = true
    showToast(`File ${file.name} berhasil diunggah! Klik 'Terapkan' untuk memproses.`)
  }
}

function applyUploadedExcel() {
  // Simulate processing values
  // We'll simulate increasing the prices of chicken items by 10%
  const simulationData = [
    { sku: 'KSP-RAW-001', price: 23000, validFrom: '2026-06-15', validTo: '2026-07-15' },
    { sku: 'KSP-CKN-002', price: 33500, validFrom: '2026-06-15', validTo: '2026-07-15' },
    { sku: 'KSP-PRD-003', price: 54000, validFrom: '2026-06-15', validTo: '2026-07-15' },
  ]
  const count = store.simulateExcelUpload(simulationData)
  uploadState.fileUploaded = false
  uploadState.fileName = ''
  showToast(`Berhasil menerapkan ${count} harga material baru dari Excel!`)
}

// ── MODAL STATES & FORM HANDLERS ─────────────────────────────────────────────
const modalState = reactive({
  open: false,
  type: '', // 'price' | 'opname' | 'adjustment' | 'transfer' | 'transform' | 'approval-review' | 'details'
  title: ''
})

const modalIcon = computed(() => {
  switch (modalState.type) {
    case 'price': return ShoppingCart
    case 'opname': return CheckSquare
    case 'adjustment': return Sliders
    case 'transfer': return ArrowLeftRight
    case 'transform': return Shuffle
    case 'approval-review': return Factory
    default: return FileText
  }
})

const validationError = ref('')

const forms = reactive({
  price: {
    sku: '',
    price: 0,
    validFrom: '',
    validTo: '',
    status: 'In Process' as 'In Process' | 'Posted'
  },
  opname: {
    warehouse: '',
    itemType: '',
    pic: '',
    notes: '',
    details: [] as any[]
  },
  adjustment: {
    warehouse: '',
    mutationType: '',
    soRef: '',
    reason: '',
    notes: '',
    details: [] as any[]
  },
  transfer: {
    origin: '',
    destination: '',
    notes: '',
    details: [] as any[]
  },
  transform: {
    transformType: 'Dekomposisi Karkas',
    warehouse: '',
    sourceSku: '',
    sourceName: '',
    sourceQty: 0,
    notes: '',
    details: [] as any[]
  },
  approvalReview: {
    type: '' as 'adjustment' | 'transform',
    record: null as any,
    comment: ''
  }
})

const selectedDetail = ref<any>(null)
const selectedDetailType = ref<string>('')

function openModal(type: string) {
  validationError.value = ''
  modalState.type = type
  modalState.open = true

  // Initialize empty forms
  if (type === 'price') {
    modalState.title = 'Update Harga Material Manual'
    forms.price.sku = ''
    forms.price.price = 0
    forms.price.validFrom = new Date().toISOString().substring(0, 10)
    forms.price.validTo = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().substring(0, 10)
    forms.price.status = 'In Process'
  }
  else if (type === 'opname') {
    modalState.title = 'Form Transaksi Stock Opname Fisik'
    forms.opname.warehouse = ''
    forms.opname.itemType = ''
    forms.opname.pic = ''
    forms.opname.notes = ''
    forms.opname.details = []
  }
  else if (type === 'adjustment') {
    modalState.title = 'Form Transaksi Penyesuaian Stok (Stock Adjustment)'
    forms.adjustment.warehouse = ''
    forms.adjustment.mutationType = 'Penyesuaian Opname'
    forms.adjustment.soRef = ''
    forms.adjustment.reason = ''
    forms.adjustment.notes = ''
    forms.adjustment.details = []
  }
  else if (type === 'transfer') {
    modalState.title = 'Form Transaksi Transfer Antar Gudang'
    forms.transfer.origin = ''
    forms.transfer.destination = ''
    forms.transfer.notes = ''
    forms.transfer.details = [
      { sku: '', qty: 0 }
    ]
  }
  else if (type === 'transform') {
    modalState.title = 'Form Transaksi Transformasi / Pengolahan Daging'
    forms.transform.transformType = 'Dekomposisi Karkas'
    forms.transform.warehouse = ''
    forms.transform.sourceSku = ''
    forms.transform.sourceQty = 0
    forms.transform.notes = ''
    forms.transform.details = []
  }
}

function closeModal() {
  modalState.open = false
  modalState.type = ''
  validationError.value = ''
}

// ── SPECIFIC FORM TRIGGERS & BEHAVIORS ───────────────────────────────────────

// 1. Price form submit
function submitPriceForm() {
  const f = forms.price
  if (!f.sku || f.price <= 0 || !f.validFrom || !f.validTo) {
    validationError.value = "Kolom bertanda bintang (*) wajib diisi dengan benar!"
    return
  }
  const item = store.items.find(i => i.sku === f.sku)
  if (!item) return

  store.addPriceUpdate({
    sku: f.sku,
    oldPrice: item.price,
    newPrice: f.price,
    validFrom: f.validFrom,
    validTo: f.validTo,
    status: f.status
  })

  showToast(`Sukses mencatat update harga material untuk ${item.name}!`)
  closeModal()
}

// 2. Opname behaviors
function opnameTypeChange() {
  const type = forms.opname.itemType
  if (!type) {
    forms.opname.details = []
    return
  }
  // Pull items of this type
  const matching = store.items.filter(item => item.type === type)
  forms.opname.details = matching.map(item => ({
    sku: item.sku,
    name: item.name,
    systemStock: item.stock,
    physicalStock: item.stock // default physical same as system
  }))
}

function submitOpnameForm(status: 'In Process' | 'Posted') {
  const f = forms.opname
  if (!f.warehouse || !f.itemType || !f.pic) {
    validationError.value = "Kolom bertanda bintang (*) wajib diisi!"
    return
  }
  if (f.details.length === 0) {
    validationError.value = "Data detail barang kosong!"
    return
  }

  // Map details with calculated diff
  const mappedDetails = f.details.map(d => ({
    sku: d.sku,
    name: d.name,
    systemStock: d.systemStock,
    physicalStock: Number(d.physicalStock) || 0,
    diff: (Number(d.physicalStock) || 0) - d.systemStock
  }))

  store.addStockOpname({
    itemType: f.itemType,
    warehouse: f.warehouse,
    pic: f.pic,
    notes: f.notes,
    status,
    details: mappedDetails
  })

  showToast(`Sukses menyimpan dokumen Stock Opname (${status})!`)
  closeModal()
}

// 3. Adjustment behaviors
function adjWarehouseOrOpnameChange() {
  forms.adjustment.soRef = ''
  forms.adjustment.details = []
}

function adjOpnameChange() {
  const refId = forms.adjustment.soRef
  if (!refId) {
    forms.adjustment.details = []
    return
  }
  const opname = store.stockOpnames.find(s => s.id === refId)
  if (!opname) return

  // Populate from Opname
  forms.adjustment.details = opname.details.map(d => ({
    sku: d.sku,
    name: d.name,
    systemStock: d.systemStock,
    finalStock: d.physicalStock, // sets finalStock to physical counted
    qtyAdjustment: d.diff,
    itemReason: d.diff !== 0 ? 'Koreksi selisih opname fisik' : 'Sesuai'
  }))
}

function addAdjRow() {
  forms.adjustment.details.push({
    sku: '',
    name: '',
    systemStock: 0,
    finalStock: 0,
    qtyAdjustment: 0,
    itemReason: ''
  })
}

function removeAdjRow(idx: number) {
  forms.adjustment.details.splice(idx, 1)
}

function adjItemRowChange(idx: number) {
  const sku = forms.adjustment.details[idx].sku
  const item = store.items.find(i => i.sku === sku)
  if (item) {
    forms.adjustment.details[idx].name = item.name
    forms.adjustment.details[idx].systemStock = item.stock
    forms.adjustment.details[idx].finalStock = item.stock
    forms.adjustment.details[idx].qtyAdjustment = 0
  }
}

function submitAdjustmentForm(status: 'In Process' | 'In Approval') {
  const f = forms.adjustment
  if (!f.warehouse || !f.mutationType || !f.reason) {
    validationError.value = "Kolom bertanda bintang (*) wajib diisi!"
    return
  }
  if (f.details.length === 0) {
    validationError.value = "Detail koreksi barang tidak boleh kosong!"
    return
  }

  // Validate reasons
  for (let i = 0; i < f.details.length; i++) {
    const d = f.details[i]
    if (!d.sku) {
      validationError.value = "Baris ke-" + (i+1) + ": Barang belum dipilih!"
      return
    }
    if (!d.itemReason) {
      validationError.value = "Baris ke-" + (i+1) + ": Alasan spesifik barang wajib diisi!"
      return
    }
  }

  const mappedDetails = f.details.map(d => ({
    sku: d.sku,
    name: d.name,
    systemStock: d.systemStock,
    finalStock: Number(d.finalStock) || 0,
    qtyAdjustment: (Number(d.finalStock) || 0) - d.systemStock,
    itemReason: d.itemReason
  }))

  store.addStockAdjustment({
    mutationType: f.mutationType,
    soRef: f.soRef || undefined,
    warehouse: f.warehouse,
    reason: f.reason,
    notes: f.notes,
    status,
    details: mappedDetails
  })

  showToast(`Sukses mengajukan penyesuaian stok (${status})!`)
  closeModal()
}

// 4. Transfer behaviors
function addTransferRow() {
  forms.transfer.details.push({ sku: '', qty: 0 })
}

function removeTransferRow(idx: number) {
  forms.transfer.details.splice(idx, 1)
}

function transferItemRowChange(idx: number) {
  const sku = forms.transfer.details[idx].sku
  const item = store.items.find(i => i.sku === sku)
  if (item) {
    forms.transfer.details[idx].name = item.name
  }
}

function submitTransferForm(status: 'In Process' | 'Posted') {
  const f = forms.transfer
  if (!f.origin || !f.destination) {
    validationError.value = "Gudang asal dan tujuan wajib diisi!"
    return
  }
  if (f.origin === f.destination) {
    validationError.value = "Gudang asal dan tujuan tidak boleh sama!"
    return
  }
  if (f.details.length === 0) {
    validationError.value = "Daftar barang pemindahan tidak boleh kosong!"
    return
  }

  // Validate items
  for (let i = 0; i < f.details.length; i++) {
    const d = f.details[i]
    if (!d.sku || d.qty <= 0) {
      validationError.value = "Baris ke-" + (i+1) + ": SKU dan kuantitas pemindahan harus diisi valid!"
      return
    }
    const storeItem = store.items.find(item => item.sku === d.sku)
    if (storeItem && storeItem.stock < d.qty) {
      validationError.value = `Baris ke-${i+1}: Stok ${storeItem.name} tidak mencukupi (Tersedia: ${storeItem.stock})`
      return
    }
  }

  store.addTransfer({
    origin: f.origin,
    destination: f.destination,
    notes: f.notes,
    status,
    details: f.details.map(d => ({
      sku: d.sku,
      name: getItemName(d.sku),
      qty: Number(d.qty)
    }))
  })

  showToast(`Sukses mencatat pemindahan barang (${status})!`)
  closeModal()
}

// 5. Transform behaviors
function transformTypeChange() {
  if (forms.transform.transformType === 'Dekomposisi Karkas') {
    // Auto set source item to Karkas Ayam
    forms.transform.sourceSku = 'KSP-CKN-002'
    transformSourceChange()
    forms.transform.sourceQty = 100
    // Generate output decompress
    forms.transform.details = [
      { sku: 'KSP-PRD-003', name: getItemName('KSP-PRD-003'), qty: 45, itemNotes: 'Hasil Dada Fillet (Boneless)' },
      { sku: 'KSP-PRD-004', name: getItemName('KSP-PRD-004'), qty: 35, itemNotes: 'Hasil Paha Ayam Potong' },
      { sku: 'KSP-PRD-005', name: getItemName('KSP-PRD-005'), qty: 20, itemNotes: 'Hasil Sayap Ayam Potong' }
    ]
  } else {
    forms.transform.sourceSku = ''
    forms.transform.sourceQty = 0
    forms.transform.details = []
  }
}

function transformSourceChange() {
  const sku = forms.transform.sourceSku
  const item = store.items.find(i => i.sku === sku)
  if (item) {
    forms.transform.sourceName = item.name
  }
}

function addTransformRow() {
  forms.transform.details.push({ sku: '', qty: 0, itemNotes: '' })
}

function removeTransformRow(idx: number) {
  forms.transform.details.splice(idx, 1)
}

function transformItemRowChange(idx: number) {
  const sku = forms.transform.details[idx].sku
  const item = store.items.find(i => i.sku === sku)
  if (item) {
    forms.transform.details[idx].name = item.name
  }
}

function submitTransformForm(status: 'In Process' | 'In Approval') {
  const f = forms.transform
  if (!f.warehouse || !f.sourceSku || f.sourceQty <= 0) {
    validationError.value = "Gudang, Item sumber, dan Kuantitas diolah wajib diisi!"
    return
  }
  
  // Validate stock
  const sourceItem = store.items.find(i => i.sku === f.sourceSku)
  if (sourceItem && sourceItem.stock < f.sourceQty) {
    validationError.value = `Stok bahan baku ${sourceItem.name} tidak mencukupi (Tersedia: ${sourceItem.stock})`
    return
  }

  if (f.details.length === 0) {
    validationError.value = "Hasil transformasi tidak boleh kosong!"
    return
  }

  for (let i = 0; i < f.details.length; i++) {
    const d = f.details[i]
    if (!d.sku || d.qty <= 0) {
      validationError.value = "Baris ke-" + (i+1) + ": SKU hasil dan kuantitas harus diisi valid!"
      return
    }
  }

  store.addTransform({
    transformType: f.transformType,
    warehouse: f.warehouse,
    sourceSku: f.sourceSku,
    sourceName: f.sourceName || getItemName(f.sourceSku),
    sourceQty: Number(f.sourceQty),
    notes: f.notes,
    status,
    details: f.details.map(d => ({
      sku: d.sku,
      name: getItemName(d.sku),
      qty: Number(d.qty),
      itemNotes: d.itemNotes
    }))
  })

  showToast(`Sukses menyimpan draf transformasi (${status})!`)
  closeModal()
}

// 6. Approval review flows
function openApprovalReview(record: any, type: 'adjustment' | 'transform') {
  modalState.type = 'approval-review'
  modalState.open = true
  modalState.title = `Review Dokumen: ${record.id}`
  
  forms.approvalReview.type = type
  forms.approvalReview.record = record
  forms.approvalReview.comment = ''
}

function submitApprovalResult(isApproved: boolean) {
  const review = forms.approvalReview
  const rec = review.record
  
  if (!isApproved && !review.comment) {
    validationError.value = "Untuk penolakan atau revisi, catatan alasan dari manager wajib diisi!"
    return
  }

  if (review.type === 'adjustment') {
    store.approveAdjustment(rec.id, isApproved, review.comment)
  } else {
    store.approveTransform(rec.id, isApproved, review.comment)
  }

  const actWord = isApproved ? 'DISETUJUI' : 'DITOLAK/REVISI'
  showToast(`Dokumen ${rec.id} berhasil ${actWord}!`)
  closeModal()
}

// 7. General Detail view popups
function viewDetails(record: any, type: string) {
  selectedDetail.value = record
  selectedDetailType.value = type
  
  modalState.type = 'details'
  modalState.open = true
  modalState.title = `Detil Dokumen: ${record.id}`
}

</script>

<style scoped>
.scrollbar-none::-webkit-scrollbar {
  display: none;
}
.scrollbar-none {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.bg-surface-150 {
  background-color: #1e2230;
}
</style>

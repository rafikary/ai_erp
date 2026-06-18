<template>
  <div class="space-y-6 animate-fade-in pb-12">
    <!-- Header -->
    <div class="flex items-center justify-between flex-wrap gap-4">
      <div class="flex items-center gap-4">
        <div
          class="w-12 h-12 rounded-xl flex items-center justify-center shadow-glow"
          style="background: linear-gradient(135deg, #6366f1, #4f46e5)"
        >
          <Database :size="24" class="text-white" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-white">Data Master</h1>
          <p class="text-gray-500 text-sm mt-0.5">
            PT Kusuma Sarana Pangan — Referensi utama: Vendor, Pelanggan, Produk, COA, dan Karyawan.
          </p>
        </div>
      </div>
      <div class="flex items-center gap-3 bg-surface-50 border border-surface-200 rounded-lg p-2 px-3">
        <div class="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse-slow"></div>
        <div class="text-xs">
          <span class="text-gray-400">Total Record: </span>
          <span class="text-indigo-400 font-semibold">{{ totalRecords }}</span>
        </div>
      </div>
    </div>

    <!-- Summary Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-5 gap-4">
      <div class="card hover:border-indigo-500/20 transition-all duration-300 cursor-pointer" @click="activeTab='vendor'">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Vendor</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold text-white">{{ store.vendors.length }}</p>
          <span class="text-xs text-indigo-400">{{ store.vendors.filter(v=>v.status==='Aktif').length }} aktif</span>
        </div>
      </div>
      <div class="card hover:border-indigo-500/20 transition-all duration-300 cursor-pointer" @click="activeTab='customer'">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Pelanggan</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold text-white">{{ store.customers.length }}</p>
          <span class="text-xs text-indigo-400">{{ store.customers.filter(c=>c.status==='Aktif').length }} aktif</span>
        </div>
      </div>
      <div class="card hover:border-indigo-500/20 transition-all duration-300 cursor-pointer" @click="activeTab='product'">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Produk / SKU</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold text-white">{{ store.products.length }}</p>
          <span class="text-xs text-indigo-400">{{ store.products.filter(p=>p.status==='Aktif').length }} aktif</span>
        </div>
      </div>
      <div class="card hover:border-indigo-500/20 transition-all duration-300 cursor-pointer" @click="activeTab='coa'">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">COA (Akun)</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold text-white">{{ store.coa.length }}</p>
          <span class="text-xs text-gray-500">5 tipe akun</span>
        </div>
      </div>
      <div class="card hover:border-indigo-500/20 transition-all duration-300 cursor-pointer" @click="activeTab='employee'">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Karyawan</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold text-white">{{ store.employees.length }}</p>
          <span class="text-xs text-indigo-400">{{ store.employees.filter(e=>e.status==='Aktif').length }} aktif</span>
        </div>
      </div>
    </div>

    <!-- Navigation Tabs -->
    <div class="flex border-b border-surface-200 overflow-x-auto gap-1 scrollbar-none">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        @click="activeTab = tab.id; searchQ = ''"
        class="px-4 py-3 text-sm font-medium transition-all border-b-2 whitespace-nowrap flex items-center gap-2"
        :class="activeTab === tab.id
          ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
          : 'border-transparent text-gray-400 hover:text-white hover:bg-surface-50'"
      >
        <component :is="tab.icon" :size="16" />
        {{ tab.label }}
      </button>
    </div>

    <!-- Search Bar (shared) -->
    <div class="flex items-center gap-3">
      <div class="relative flex-1 max-w-sm">
        <Search :size="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          v-model="searchQ"
          type="text"
          :placeholder="`Cari ${currentTabLabel}...`"
          class="input-field pl-9 py-2 text-sm"
        />
      </div>
      <button @click="openModal('add')" class="btn-primary text-xs py-2">
        <Plus :size="14" /> Tambah {{ currentTabLabel }}
      </button>
    </div>

    <!-- ── 1. VENDOR TAB ── -->
    <div v-if="activeTab === 'vendor'" class="card space-y-4">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-surface-200 text-gray-500 text-xs">
              <th class="pb-3">Kode / Nama Vendor</th>
              <th class="pb-3">Kategori</th>
              <th class="pb-3">PIC Kontak</th>
              <th class="pb-3">Telepon</th>
              <th class="pb-3 text-right">Term Bayar</th>
              <th class="pb-3 text-center">Status</th>
              <th class="pb-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-200/50">
            <tr v-for="v in filteredVendors" :key="v.id" class="table-row-hover">
              <td class="py-3.5">
                <div class="font-medium text-white">{{ v.name }}</div>
                <div class="text-xs text-indigo-400 font-mono">{{ v.code }}</div>
              </td>
              <td class="py-3.5 text-gray-400 text-xs">{{ v.category }}</td>
              <td class="py-3.5 text-gray-200 text-xs">{{ v.contact }}</td>
              <td class="py-3.5 text-gray-400 text-xs font-mono">{{ v.phone }}</td>
              <td class="py-3.5 text-right font-mono text-xs text-gray-300">{{ v.paymentTerm }} hari</td>
              <td class="py-3.5 text-center">
                <span v-if="v.status === 'Aktif'" class="badge badge-success text-[10px]">Aktif</span>
                <span v-else-if="v.status === 'Blacklist'" class="badge badge-danger text-[10px]">Blacklist</span>
                <span v-else class="badge badge-neutral text-[10px]">Tidak Aktif</span>
              </td>
              <td class="py-3.5 text-center">
                <div class="flex items-center justify-center gap-2">
                  <button @click="openModal('edit', v)" class="text-xs text-indigo-400 hover:text-indigo-300">Edit</button>
                  <button @click="confirmDelete('vendor', v.id, v.name)" class="text-xs text-red-400 hover:text-red-300">Hapus</button>
                </div>
              </td>
            </tr>
            <tr v-if="filteredVendors.length === 0">
              <td colspan="7" class="py-10 text-center text-gray-500 text-sm">Tidak ada vendor ditemukan.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ── 2. CUSTOMER TAB ── -->
    <div v-if="activeTab === 'customer'" class="card space-y-4">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-surface-200 text-gray-500 text-xs">
              <th class="pb-3">Kode / Nama Pelanggan</th>
              <th class="pb-3">Kategori</th>
              <th class="pb-3">Kontak</th>
              <th class="pb-3 text-right">Limit Kredit</th>
              <th class="pb-3 text-right">Term Bayar</th>
              <th class="pb-3 text-center">Status</th>
              <th class="pb-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-200/50">
            <tr v-for="c in filteredCustomers" :key="c.id" class="table-row-hover">
              <td class="py-3.5">
                <div class="font-medium text-white">{{ c.name }}</div>
                <div class="text-xs text-indigo-400 font-mono">{{ c.code }}</div>
              </td>
              <td class="py-3.5 text-gray-400 text-xs">{{ c.category }}</td>
              <td class="py-3.5">
                <div class="text-gray-200 text-xs">{{ c.contact }}</div>
                <div class="text-gray-500 text-[10px]">{{ c.phone }}</div>
              </td>
              <td class="py-3.5 text-right font-mono text-xs text-emerald-400">Rp {{ c.creditLimit.toLocaleString('id-ID') }}</td>
              <td class="py-3.5 text-right font-mono text-xs text-gray-300">{{ c.paymentTerm }} hari</td>
              <td class="py-3.5 text-center">
                <span v-if="c.status === 'Aktif'" class="badge badge-success text-[10px]">Aktif</span>
                <span v-else class="badge badge-neutral text-[10px]">Tidak Aktif</span>
              </td>
              <td class="py-3.5 text-center">
                <div class="flex items-center justify-center gap-2">
                  <button @click="openModal('edit', c)" class="text-xs text-indigo-400 hover:text-indigo-300">Edit</button>
                  <button @click="confirmDelete('customer', c.id, c.name)" class="text-xs text-red-400 hover:text-red-300">Hapus</button>
                </div>
              </td>
            </tr>
            <tr v-if="filteredCustomers.length === 0">
              <td colspan="7" class="py-10 text-center text-gray-500 text-sm">Tidak ada pelanggan ditemukan.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ── 3. PRODUCT TAB ── -->
    <div v-if="activeTab === 'product'" class="card space-y-4">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-surface-200 text-gray-500 text-xs">
              <th class="pb-3">SKU / Nama Produk</th>
              <th class="pb-3">Tipe</th>
              <th class="pb-3">Satuan</th>
              <th class="pb-3 text-right">Harga Beli</th>
              <th class="pb-3 text-right">Harga Jual</th>
              <th class="pb-3 text-right">Min Stok</th>
              <th class="pb-3 text-center">Status</th>
              <th class="pb-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-200/50">
            <tr v-for="p in filteredProducts" :key="p.id" class="table-row-hover">
              <td class="py-3.5">
                <div class="font-medium text-white">{{ p.name }}</div>
                <div class="text-xs text-indigo-400 font-mono">{{ p.sku }}</div>
              </td>
              <td class="py-3.5">
                <span class="text-[10px] px-2 py-0.5 rounded-full font-medium"
                  :class="{
                    'bg-emerald-500/15 text-emerald-400': p.type === 'Produk Jadi',
                    'bg-blue-500/15 text-blue-400': p.type === 'Bahan Baku',
                    'bg-purple-500/15 text-purple-400': p.type === 'Sampingan',
                    'bg-amber-500/15 text-amber-400': p.type === 'Packaging',
                  }"
                >{{ p.type }}</span>
              </td>
              <td class="py-3.5 text-gray-400 text-xs">{{ p.uom }}</td>
              <td class="py-3.5 text-right font-mono text-xs text-gray-400">Rp {{ p.costPrice.toLocaleString('id-ID') }}</td>
              <td class="py-3.5 text-right font-mono text-xs text-emerald-400 font-semibold">
                <span v-if="p.sellPrice > 0">Rp {{ p.sellPrice.toLocaleString('id-ID') }}</span>
                <span v-else class="text-gray-600">—</span>
              </td>
              <td class="py-3.5 text-right font-mono text-xs text-gray-300">{{ p.minStock }} {{ p.uom }}</td>
              <td class="py-3.5 text-center">
                <span v-if="p.status === 'Aktif'" class="badge badge-success text-[10px]">Aktif</span>
                <span v-else class="badge badge-neutral text-[10px]">Tidak Aktif</span>
              </td>
              <td class="py-3.5 text-center">
                <button @click="openModal('edit', p)" class="text-xs text-indigo-400 hover:text-indigo-300">Edit</button>
              </td>
            </tr>
            <tr v-if="filteredProducts.length === 0">
              <td colspan="8" class="py-10 text-center text-gray-500 text-sm">Tidak ada produk ditemukan.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ── 4. COA TAB ── -->
    <div v-if="activeTab === 'coa'" class="card space-y-4">
      <!-- COA type filter -->
      <div class="flex gap-2 flex-wrap">
        <button
          v-for="t in coaTypes" :key="t"
          @click="coaFilter = t"
          class="text-xs px-3 py-1.5 rounded-full border transition-all"
          :class="coaFilter === t ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-400' : 'border-surface-200 text-gray-500 hover:text-white'"
        >{{ t }}</button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-surface-200 text-gray-500 text-xs">
              <th class="pb-3">Kode Akun</th>
              <th class="pb-3">Nama Akun</th>
              <th class="pb-3">Tipe</th>
              <th class="pb-3">Saldo Normal</th>
              <th class="pb-3 text-center">Level</th>
              <th class="pb-3">Akun Induk</th>
              <th class="pb-3 text-center">Aktif</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-200/50">
            <tr v-for="c in filteredCOA" :key="c.id" class="table-row-hover"
              :class="{ 'bg-surface-50/30': c.level === 1, 'bg-surface-100/10': c.level === 2 }">
              <td class="py-3 font-mono text-xs"
                :class="{ 'text-white font-bold': c.level === 1, 'text-indigo-300 font-semibold': c.level === 2, 'text-gray-300': c.level === 3 }">
                {{ c.code }}
              </td>
              <td class="py-3"
                :class="{ 'text-white font-bold text-sm': c.level === 1, 'text-gray-100 font-semibold': c.level === 2, 'text-gray-300 text-xs pl-4': c.level === 3 }">
                {{ c.level === 3 ? '↳ ' : '' }}{{ c.name }}
              </td>
              <td class="py-3 text-xs">
                <span class="px-2 py-0.5 rounded text-[10px] font-medium"
                  :class="{
                    'bg-blue-500/15 text-blue-400': c.type==='Aset',
                    'bg-red-500/15 text-red-400': c.type==='Kewajiban',
                    'bg-purple-500/15 text-purple-400': c.type==='Ekuitas',
                    'bg-emerald-500/15 text-emerald-400': c.type==='Pendapatan',
                    'bg-amber-500/15 text-amber-400': c.type==='Beban',
                  }">{{ c.type }}</span>
              </td>
              <td class="py-3 text-xs" :class="c.normalBalance==='Debit' ? 'text-blue-400' : 'text-emerald-400'">
                {{ c.normalBalance }}
              </td>
              <td class="py-3 text-center text-xs text-gray-400">{{ c.level }}</td>
              <td class="py-3 text-xs text-gray-500 font-mono">{{ c.parentCode || '—' }}</td>
              <td class="py-3 text-center">
                <span v-if="c.isActive" class="badge badge-success text-[10px]">Ya</span>
                <span v-else class="badge badge-neutral text-[10px]">Tidak</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ── 5. EMPLOYEE TAB ── -->
    <div v-if="activeTab === 'employee'" class="card space-y-4">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-surface-200 text-gray-500 text-xs">
              <th class="pb-3">NIK / Nama</th>
              <th class="pb-3">Departemen</th>
              <th class="pb-3">Jabatan</th>
              <th class="pb-3">Role Sistem</th>
              <th class="pb-3">Kontak</th>
              <th class="pb-3">Bergabung</th>
              <th class="pb-3 text-center">Status</th>
              <th class="pb-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-200/50">
            <tr v-for="e in filteredEmployees" :key="e.id" class="table-row-hover">
              <td class="py-3.5">
                <div class="font-medium text-white">{{ e.name }}</div>
                <div class="text-xs text-gray-500 font-mono">NIK: {{ e.nik }}</div>
              </td>
              <td class="py-3.5 text-gray-400 text-xs">{{ e.department }}</td>
              <td class="py-3.5 text-gray-200 text-xs">{{ e.position }}</td>
              <td class="py-3.5 text-xs">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-medium"
                  :class="{
                    'bg-indigo-500/15 text-indigo-400': e.role==='Admin',
                    'bg-amber-500/15 text-amber-400': e.role==='Manager',
                    'bg-blue-500/15 text-blue-400': e.role==='Staff',
                    'bg-gray-500/15 text-gray-400': e.role==='Operator',
                  }">{{ e.role }}</span>
              </td>
              <td class="py-3.5">
                <div class="text-gray-300 text-xs">{{ e.phone }}</div>
                <div class="text-gray-500 text-[10px]">{{ e.email }}</div>
              </td>
              <td class="py-3.5 text-gray-500 text-xs">{{ e.joinDate }}</td>
              <td class="py-3.5 text-center">
                <span v-if="e.status === 'Aktif'" class="badge badge-success text-[10px]">Aktif</span>
                <span v-else-if="e.status === 'Cuti'" class="badge badge-warning text-[10px]">Cuti</span>
                <span v-else class="badge badge-neutral text-[10px]">Tidak Aktif</span>
              </td>
              <td class="py-3.5 text-center">
                <button @click="openModal('edit', e)" class="text-xs text-indigo-400 hover:text-indigo-300">Edit</button>
              </td>
            </tr>
            <tr v-if="filteredEmployees.length === 0">
              <td colspan="8" class="py-10 text-center text-gray-500 text-sm">Tidak ada karyawan ditemukan.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ─────────── MODALS ─────────── -->
    <div
      v-if="modal.open"
      class="fixed inset-0 bg-surface/85 backdrop-blur-sm z-40 flex items-center justify-center p-4 overflow-y-auto"
      @click.self="modal.open = false"
    >
      <div class="bg-surface-50 border border-surface-200 w-full max-w-2xl rounded-xl p-6 shadow-2xl relative animate-fade-in my-8">
        <div class="flex items-center justify-between border-b border-surface-200 pb-4 mb-5">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <component :is="currentTabIcon" :size="18" class="text-indigo-400" />
            {{ modal.mode === 'add' ? 'Tambah' : 'Edit' }} {{ currentTabLabel }}
          </h3>
          <button @click="modal.open = false" class="text-gray-500 hover:text-white text-lg">✕</button>
        </div>

        <!-- Validation Error -->
        <div v-if="validErr" class="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg mb-4 text-xs flex items-center gap-2">
          <AlertCircle :size="14" /><span>{{ validErr }}</span>
        </div>

        <!-- VENDOR FORM -->
        <div v-if="activeTab === 'vendor'" class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="md:col-span-2">
            <label class="form-label">Nama Vendor *</label>
            <input v-model="form.name" type="text" class="input-field" placeholder="PT / CV / UD nama vendor" />
          </div>
          <div>
            <label class="form-label">Kategori *</label>
            <select v-model="form.category" class="input-field">
              <option value="">-- Pilih Kategori --</option>
              <option>Supplier Ayam</option><option>Supplier Pakan</option>
              <option>Supplier Packaging</option><option>Jasa Logistik</option>
              <option>Supplier Lainnya</option>
            </select>
          </div>
          <div>
            <label class="form-label">PIC / Kontak *</label>
            <input v-model="form.contact" type="text" class="input-field" placeholder="Nama PIC" />
          </div>
          <div>
            <label class="form-label">Telepon *</label>
            <input v-model="form.phone" type="text" class="input-field" placeholder="0812-xxxx-xxxx" />
          </div>
          <div>
            <label class="form-label">Email</label>
            <input v-model="form.email" type="email" class="input-field" placeholder="email@domain.com" />
          </div>
          <div>
            <label class="form-label">NPWP</label>
            <input v-model="form.npwp" type="text" class="input-field" placeholder="xx.xxx.xxx.x-xxx.xxx" />
          </div>
          <div>
            <label class="form-label">Term Pembayaran (hari) *</label>
            <input v-model.number="form.paymentTerm" type="number" class="input-field" placeholder="14" />
          </div>
          <div class="md:col-span-2">
            <label class="form-label">Alamat</label>
            <input v-model="form.address" type="text" class="input-field" placeholder="Alamat lengkap vendor" />
          </div>
          <div>
            <label class="form-label">Status *</label>
            <select v-model="form.status" class="input-field">
              <option>Aktif</option><option>Tidak Aktif</option><option>Blacklist</option>
            </select>
          </div>
        </div>

        <!-- CUSTOMER FORM -->
        <div v-if="activeTab === 'customer'" class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="md:col-span-2">
            <label class="form-label">Nama Pelanggan *</label>
            <input v-model="form.name" type="text" class="input-field" placeholder="PT / CV / nama pelanggan" />
          </div>
          <div>
            <label class="form-label">Kategori *</label>
            <select v-model="form.category" class="input-field">
              <option value="">-- Pilih Kategori --</option>
              <option>Supermarket</option><option>Restoran</option><option>Koperasi</option>
              <option>Katering</option><option>Horeka</option><option>Lainnya</option>
            </select>
          </div>
          <div>
            <label class="form-label">PIC / Kontak *</label>
            <input v-model="form.contact" type="text" class="input-field" placeholder="Nama PIC" />
          </div>
          <div>
            <label class="form-label">Telepon *</label>
            <input v-model="form.phone" type="text" class="input-field" placeholder="0812-xxxx-xxxx" />
          </div>
          <div>
            <label class="form-label">Email</label>
            <input v-model="form.email" type="email" class="input-field" />
          </div>
          <div>
            <label class="form-label">Limit Kredit (Rp)</label>
            <input v-model.number="form.creditLimit" type="number" class="input-field" placeholder="100000000" />
          </div>
          <div>
            <label class="form-label">Term Pembayaran (hari) *</label>
            <input v-model.number="form.paymentTerm" type="number" class="input-field" placeholder="14" />
          </div>
          <div class="md:col-span-2">
            <label class="form-label">Alamat</label>
            <input v-model="form.address" type="text" class="input-field" placeholder="Alamat lengkap" />
          </div>
          <div>
            <label class="form-label">NPWP</label>
            <input v-model="form.npwp" type="text" class="input-field" />
          </div>
          <div>
            <label class="form-label">Status *</label>
            <select v-model="form.status" class="input-field">
              <option>Aktif</option><option>Tidak Aktif</option>
            </select>
          </div>
        </div>

        <!-- PRODUCT FORM -->
        <div v-if="activeTab === 'product'" class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="md:col-span-2">
            <label class="form-label">Nama Produk *</label>
            <input v-model="form.name" type="text" class="input-field" placeholder="Nama produk / bahan" />
          </div>
          <div>
            <label class="form-label">SKU *</label>
            <input v-model="form.sku" type="text" class="input-field" placeholder="KSP-XXX-001" />
          </div>
          <div>
            <label class="form-label">Tipe *</label>
            <select v-model="form.type" class="input-field">
              <option>Bahan Baku</option><option>Produk Jadi</option>
              <option>Sampingan</option><option>Packaging</option>
            </select>
          </div>
          <div>
            <label class="form-label">Kategori</label>
            <input v-model="form.category" type="text" class="input-field" placeholder="Kategori produk" />
          </div>
          <div>
            <label class="form-label">Satuan (UoM) *</label>
            <select v-model="form.uom" class="input-field">
              <option>ekor</option><option>kg</option><option>pcs</option><option>roll</option><option>box</option>
            </select>
          </div>
          <div>
            <label class="form-label">Harga Beli (Rp) *</label>
            <input v-model.number="form.costPrice" type="number" class="input-field" />
          </div>
          <div>
            <label class="form-label">Harga Jual (Rp)</label>
            <input v-model.number="form.sellPrice" type="number" class="input-field" />
          </div>
          <div>
            <label class="form-label">Minimum Stok *</label>
            <input v-model.number="form.minStock" type="number" class="input-field" />
          </div>
          <div>
            <label class="form-label">Status *</label>
            <select v-model="form.status" class="input-field">
              <option>Aktif</option><option>Tidak Aktif</option>
            </select>
          </div>
        </div>

        <!-- EMPLOYEE FORM -->
        <div v-if="activeTab === 'employee'" class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="md:col-span-2">
            <label class="form-label">Nama Lengkap *</label>
            <input v-model="form.name" type="text" class="input-field" placeholder="Nama karyawan" />
          </div>
          <div>
            <label class="form-label">NIK *</label>
            <input v-model="form.nik" type="text" class="input-field" placeholder="202401XXX" />
          </div>
          <div>
            <label class="form-label">Departemen *</label>
            <select v-model="form.department" class="input-field">
              <option value="">-- Pilih Departemen --</option>
              <option>Gudang & Logistik</option><option>Produksi</option><option>QC & Compliance</option>
              <option>Keuangan</option><option>Pembelian</option><option>Penjualan</option>
              <option>IT & Sistem</option><option>SDM</option>
            </select>
          </div>
          <div>
            <label class="form-label">Jabatan *</label>
            <input v-model="form.position" type="text" class="input-field" placeholder="Jabatan karyawan" />
          </div>
          <div>
            <label class="form-label">Role Sistem *</label>
            <select v-model="form.role" class="input-field">
              <option>Admin</option><option>Manager</option><option>Staff</option><option>Operator</option>
            </select>
          </div>
          <div>
            <label class="form-label">Telepon</label>
            <input v-model="form.phone" type="text" class="input-field" placeholder="0812-xxxx-xxxx" />
          </div>
          <div>
            <label class="form-label">Email</label>
            <input v-model="form.email" type="email" class="input-field" />
          </div>
          <div>
            <label class="form-label">Tanggal Bergabung *</label>
            <input v-model="form.joinDate" type="date" class="input-field" />
          </div>
          <div>
            <label class="form-label">Status *</label>
            <select v-model="form.status" class="input-field">
              <option>Aktif</option><option>Tidak Aktif</option><option>Cuti</option>
            </select>
          </div>
        </div>

        <!-- Footer Buttons -->
        <div class="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-surface-200">
          <button @click="modal.open = false" class="btn-secondary text-sm py-2 px-5">Batal</button>
          <button @click="saveForm" class="btn-primary text-sm py-2 px-5">
            <CheckCircle :size="14" /> Simpan Data
          </button>
        </div>
      </div>
    </div>

    <!-- Delete Confirm Modal -->
    <div
      v-if="deleteConfirm.open"
      class="fixed inset-0 bg-surface/85 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      @click.self="deleteConfirm.open = false"
    >
      <div class="bg-surface-50 border border-red-500/30 w-full max-w-sm rounded-xl p-6 shadow-2xl animate-fade-in">
        <div class="flex items-center gap-3 mb-4">
          <div class="w-10 h-10 rounded-xl bg-red-500/15 flex items-center justify-center">
            <AlertCircle :size="20" class="text-red-400" />
          </div>
          <div>
            <h3 class="font-bold text-white text-sm">Konfirmasi Hapus</h3>
            <p class="text-gray-500 text-xs mt-0.5">Tindakan ini tidak dapat dibatalkan.</p>
          </div>
        </div>
        <p class="text-gray-300 text-sm mb-5">
          Yakin ingin menghapus <span class="text-white font-semibold">{{ deleteConfirm.name }}</span>?
        </p>
        <div class="flex gap-3">
          <button @click="deleteConfirm.open = false" class="btn-secondary text-sm py-2 flex-1">Batal</button>
          <button @click="executeDelete" class="flex-1 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2">
            <Trash2 :size="14" /> Hapus
          </button>
        </div>
      </div>
    </div>

    <!-- Toast -->
    <transition name="toast">
      <div v-if="toast" class="fixed bottom-6 right-6 z-50 bg-indigo-600 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 text-sm font-medium">
        <CheckCircle :size="18" />{{ toast }}
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import {
  Database, Search, Plus, CheckCircle, AlertCircle, Trash2,
  Building2, Users, Package, BookOpen, UserCircle
} from 'lucide-vue-next'
import { useMasterDataStore } from '@/stores/masterdata'

const store = useMasterDataStore()

// ── Tab Config ──────────────────────────────────────────────────────────────
const activeTab = ref('vendor')
const tabs = [
  { id: 'vendor',   label: 'Vendor',    icon: Building2   },
  { id: 'customer', label: 'Pelanggan', icon: Users       },
  { id: 'product',  label: 'Produk/SKU',icon: Package     },
  { id: 'coa',      label: 'COA Akun',  icon: BookOpen    },
  { id: 'employee', label: 'Karyawan',  icon: UserCircle  },
]

const currentTabLabel = computed(() => tabs.find(t => t.id === activeTab.value)?.label ?? '')
const currentTabIcon  = computed(() => tabs.find(t => t.id === activeTab.value)?.icon ?? Database)

const totalRecords = computed(() =>
  store.vendors.length + store.customers.length + store.products.length + store.coa.length + store.employees.length
)

// ── Search ──────────────────────────────────────────────────────────────────
const searchQ = ref('')
const filteredVendors   = computed(() => store.vendors.filter(v => !searchQ.value || v.name.toLowerCase().includes(searchQ.value.toLowerCase()) || v.code.toLowerCase().includes(searchQ.value.toLowerCase())))
const filteredCustomers = computed(() => store.customers.filter(c => !searchQ.value || c.name.toLowerCase().includes(searchQ.value.toLowerCase()) || c.code.toLowerCase().includes(searchQ.value.toLowerCase())))
const filteredProducts  = computed(() => store.products.filter(p => !searchQ.value || p.name.toLowerCase().includes(searchQ.value.toLowerCase()) || p.sku.toLowerCase().includes(searchQ.value.toLowerCase())))
const filteredEmployees = computed(() => store.employees.filter(e => !searchQ.value || e.name.toLowerCase().includes(searchQ.value.toLowerCase()) || e.nik.toLowerCase().includes(searchQ.value.toLowerCase())))

// COA filter
const coaFilter = ref('Semua')
const coaTypes  = ['Semua', 'Aset', 'Kewajiban', 'Ekuitas', 'Pendapatan', 'Beban']
const filteredCOA = computed(() => store.coa.filter(c =>
  (coaFilter.value === 'Semua' || c.type === coaFilter.value) &&
  (!searchQ.value || c.name.toLowerCase().includes(searchQ.value.toLowerCase()) || c.code.includes(searchQ.value))
))

// ── Modal State ─────────────────────────────────────────────────────────────
const modal    = reactive({ open: false, mode: 'add' as 'add' | 'edit' })
const validErr = ref('')
const form     = ref<Record<string, any>>({})
const editId   = ref<string | null>(null)

function openModal(mode: 'add' | 'edit', data?: any) {
  modal.mode = mode
  validErr.value = ''
  editId.value = data?.id ?? null
  if (mode === 'add') {
    // default blanks per tab
    if (activeTab.value === 'vendor')
      form.value = { name: '', category: '', contact: '', phone: '', email: '', address: '', npwp: '', paymentTerm: 14, status: 'Aktif' }
    else if (activeTab.value === 'customer')
      form.value = { name: '', category: '', contact: '', phone: '', email: '', address: '', npwp: '', creditLimit: 0, paymentTerm: 14, status: 'Aktif' }
    else if (activeTab.value === 'product')
      form.value = { sku: '', name: '', category: '', uom: 'kg', type: 'Produk Jadi', costPrice: 0, sellPrice: 0, minStock: 0, status: 'Aktif' }
    else if (activeTab.value === 'employee')
      form.value = { nik: '', name: '', department: '', position: '', phone: '', email: '', joinDate: '', status: 'Aktif', role: 'Staff' }
  } else {
    form.value = { ...data }
  }
  modal.open = true
}

function saveForm() {
  validErr.value = ''
  if (!form.value.name?.trim()) { validErr.value = 'Nama wajib diisi.'; return }

  if (activeTab.value === 'vendor') {
    if (!form.value.category) { validErr.value = 'Kategori wajib dipilih.'; return }
    if (modal.mode === 'add') store.addVendor(form.value as any)
    else store.updateVendor(editId.value!, form.value as any)
  } else if (activeTab.value === 'customer') {
    if (!form.value.category) { validErr.value = 'Kategori wajib dipilih.'; return }
    if (modal.mode === 'add') store.addCustomer(form.value as any)
    else store.updateCustomer(editId.value!, form.value as any)
  } else if (activeTab.value === 'product') {
    if (!form.value.sku?.trim()) { validErr.value = 'SKU wajib diisi.'; return }
    if (modal.mode === 'add') store.addProduct(form.value as any)
    else store.updateProduct(editId.value!, form.value as any)
  } else if (activeTab.value === 'employee') {
    if (!form.value.nik?.trim()) { validErr.value = 'NIK wajib diisi.'; return }
    if (modal.mode === 'add') store.addEmployee(form.value as any)
    else store.updateEmployee(editId.value!, form.value as any)
  }

  modal.open = false
  showToast(`${currentTabLabel.value} berhasil ${modal.mode === 'add' ? 'ditambahkan' : 'diperbarui'}!`)
}

// ── Delete ──────────────────────────────────────────────────────────────────
const deleteConfirm = reactive({ open: false, type: '', id: '', name: '' })

function confirmDelete(type: string, id: string, name: string) {
  Object.assign(deleteConfirm, { open: true, type, id, name })
}
function executeDelete() {
  if (deleteConfirm.type === 'vendor')   store.deleteVendor(deleteConfirm.id)
  if (deleteConfirm.type === 'customer') store.deleteCustomer(deleteConfirm.id)
  deleteConfirm.open = false
  showToast('Data berhasil dihapus.')
}

// ── Toast ────────────────────────────────────────────────────────────────────
const toast = ref('')
function showToast(msg: string) {
  toast.value = msg
  setTimeout(() => { toast.value = '' }, 3000)
}
</script>

<style scoped>
.form-label { @apply block text-xs text-gray-400 mb-1.5 font-semibold; }
.toast-enter-active, .toast-leave-active { transition: all 0.35s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(12px); }
</style>

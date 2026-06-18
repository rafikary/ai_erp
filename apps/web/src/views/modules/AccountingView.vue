<template>
  <div class="space-y-6 animate-fade-in pb-12">
    <!-- Header -->
    <div class="flex items-center justify-between flex-wrap gap-4">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-xl flex items-center justify-center shadow-glow"
          style="background: linear-gradient(135deg, #8b5cf6, #7c3aed)">
          <BookOpen :size="24" class="text-white" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-white">Akuntansi</h1>
          <p class="text-gray-500 text-sm mt-0.5">
            PT Kusuma Sarana Pangan — Jurnal Entri, Hutang/Piutang, dan Rekonsiliasi Bank.
          </p>
        </div>
      </div>
      <div class="flex items-center gap-3 bg-surface-50 border border-surface-200 rounded-lg p-2 px-3">
        <div class="w-2.5 h-2.5 rounded-full bg-purple-500 animate-pulse-slow"></div>
        <div class="text-xs">
          <span class="text-gray-400">Periode: </span>
          <span class="text-purple-400 font-semibold">Juni 2026 (Terbuka)</span>
        </div>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="card hover:border-purple-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Total Piutang (AR)</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-lg font-bold text-white">Rp {{ totalAR.toLocaleString('id-ID') }}</p>
        </div>
        <p class="text-xs text-gray-500 mt-1">{{ store.arRecords.filter(a => a.status !== 'Paid').length }} belum lunas</p>
      </div>
      <div class="card hover:border-purple-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Total Hutang (AP)</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-lg font-bold text-red-400">Rp {{ totalAP.toLocaleString('id-ID') }}</p>
        </div>
        <p class="text-xs text-gray-500 mt-1">{{ store.apRecords.filter(a => a.status !== 'Paid').length }} belum lunas</p>
      </div>
      <div class="card hover:border-purple-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Jurnal Entri (Bulan Ini)</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold text-white">{{ store.journalEntries.length }}</p>
          <span class="text-xs text-purple-400">{{ store.journalEntries.filter(j => j.status === 'Posted').length }} posted</span>
        </div>
      </div>
      <div class="card hover:border-purple-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Posisi Kas</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-lg font-bold text-emerald-400">Rp 8,71 M</p>
        </div>
        <p class="text-xs text-gray-500 mt-1">Per 15 Jun 2026</p>
      </div>
    </div>

    <!-- Tabs -->
    <div class="flex border-b border-surface-200 overflow-x-auto gap-1 scrollbar-none">
      <button v-for="tab in tabs" :key="tab.id" @click="activeTab = tab.id"
        class="px-4 py-3 text-sm font-medium transition-all border-b-2 whitespace-nowrap flex items-center gap-2"
        :class="activeTab === tab.id
          ? 'border-purple-500 text-purple-400 bg-purple-500/5'
          : 'border-transparent text-gray-400 hover:text-white hover:bg-surface-50'">
        <component :is="tab.icon" :size="16" />{{ tab.label }}
      </button>
    </div>

    <!-- ── 1. JURNAL ENTRI TAB ── -->
    <div v-if="activeTab === 'journal'" class="card space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-semibold text-white">Daftar Jurnal Entri</h3>
        <button @click="openJEModal" class="btn-primary text-xs py-1.5 px-3 bg-purple-700 hover:bg-purple-600">
          <Plus :size="13" /> Buat Jurnal
        </button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead><tr class="border-b border-surface-200 text-gray-500 text-xs">
            <th class="pb-3">No. JE</th><th class="pb-3">Tanggal</th><th class="pb-3">Referensi</th>
            <th class="pb-3">Deskripsi</th><th class="pb-3">Dibuat Oleh</th>
            <th class="pb-3 text-right">Total Debit</th><th class="pb-3 text-center">Status</th><th class="pb-3 text-center">Aksi</th>
          </tr></thead>
          <tbody class="divide-y divide-surface-200/50">
            <tr v-for="je in store.journalEntries" :key="je.id" class="table-row-hover">
              <td class="py-3.5 font-mono text-xs text-white font-medium">{{ je.id }}</td>
              <td class="py-3.5 text-gray-400 text-xs">{{ je.date }}</td>
              <td class="py-3.5 text-purple-400 font-mono text-xs">{{ je.reference }}</td>
              <td class="py-3.5 text-gray-200 text-xs max-w-[200px] truncate" :title="je.description">{{ je.description }}</td>
              <td class="py-3.5 text-gray-400 text-xs">{{ je.createdBy }}</td>
              <td class="py-3.5 text-right font-mono text-xs text-white font-semibold">Rp {{ je.totalDebit.toLocaleString('id-ID') }}</td>
              <td class="py-3.5 text-center">
                <span v-if="je.status === 'Posted'" class="badge badge-success text-[10px]">Posted</span>
                <span v-else class="badge badge-warning text-[10px]">Draft</span>
              </td>
              <td class="py-3.5 text-center">
                <div class="flex items-center justify-center gap-2">
                  <button @click="viewJE(je)" class="text-xs text-purple-400 hover:text-purple-300">Detail</button>
                  <button v-if="je.status === 'Draft'"
                    @click="store.postJournal(je.id); showToast('Jurnal berhasil di-posting!')"
                    class="text-xs bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 font-medium">
                    Post
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ── 2. HUTANG (AP) TAB ── -->
    <div v-if="activeTab === 'ap'" class="card space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-semibold text-white">Daftar Hutang Usaha (Accounts Payable)</h3>
        <div class="bg-red-500/10 border border-red-500/20 px-3 py-1.5 rounded-lg text-xs">
          <span class="text-gray-400">Total Outstanding: </span>
          <span class="text-red-400 font-bold">Rp {{ totalAP.toLocaleString('id-ID') }}</span>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead><tr class="border-b border-surface-200 text-gray-500 text-xs">
            <th class="pb-3">ID AP</th><th class="pb-3">Tanggal</th><th class="pb-3">Jatuh Tempo</th>
            <th class="pb-3">Vendor</th><th class="pb-3">Ref. Invoice</th>
            <th class="pb-3 text-right">Total</th><th class="pb-3 text-right">Sisa</th>
            <th class="pb-3 text-center">Status</th><th class="pb-3 text-center">Aksi</th>
          </tr></thead>
          <tbody class="divide-y divide-surface-200/50">
            <tr v-for="ap in store.apRecords" :key="ap.id" class="table-row-hover">
              <td class="py-3.5 font-mono text-xs text-white font-medium">{{ ap.id }}</td>
              <td class="py-3.5 text-gray-400 text-xs">{{ ap.date }}</td>
              <td class="py-3.5 text-xs" :class="isOverdue(ap.dueDate) && ap.status !== 'Paid' ? 'text-red-400 font-semibold' : 'text-gray-400'">
                {{ ap.dueDate }}<span v-if="isOverdue(ap.dueDate) && ap.status !== 'Paid'" class="ml-1 text-[9px]">(LEWAT)</span>
              </td>
              <td class="py-3.5 text-gray-200 text-xs font-medium">{{ ap.vendorName }}</td>
              <td class="py-3.5 text-purple-400 font-mono text-xs">{{ ap.invoiceRef }}</td>
              <td class="py-3.5 text-right font-mono text-xs text-white">Rp {{ ap.total.toLocaleString('id-ID') }}</td>
              <td class="py-3.5 text-right font-mono text-xs font-bold" :class="ap.remaining > 0 ? 'text-red-400' : 'text-gray-600'">
                Rp {{ ap.remaining.toLocaleString('id-ID') }}
              </td>
              <td class="py-3.5 text-center">
                <span v-if="ap.status === 'Paid'" class="badge badge-success text-[10px]">Lunas</span>
                <span v-else-if="ap.status === 'Partial'" class="badge badge-warning text-[10px]">Sebagian</span>
                <span v-else-if="ap.status === 'Overdue'" class="badge badge-danger text-[10px]">Jatuh Tempo</span>
                <span v-else class="badge badge-neutral text-[10px]">Open</span>
              </td>
              <td class="py-3.5 text-center">
                <button v-if="ap.status !== 'Paid'"
                  @click="store.payAP(ap.id, ap.remaining); showToast(`Pembayaran AP ${ap.id} berhasil!`)"
                  class="text-xs bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 font-medium">
                  Bayar Lunas
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ── 3. PIUTANG (AR) TAB ── -->
    <div v-if="activeTab === 'ar'" class="card space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-semibold text-white">Daftar Piutang Usaha (Accounts Receivable)</h3>
        <div class="bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg text-xs">
          <span class="text-gray-400">Total Outstanding: </span>
          <span class="text-emerald-400 font-bold">Rp {{ totalAR.toLocaleString('id-ID') }}</span>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead><tr class="border-b border-surface-200 text-gray-500 text-xs">
            <th class="pb-3">ID AR</th><th class="pb-3">Tanggal</th><th class="pb-3">Jatuh Tempo</th>
            <th class="pb-3">Pelanggan</th><th class="pb-3">Ref. Invoice</th>
            <th class="pb-3 text-right">Total</th><th class="pb-3 text-right">Sisa</th>
            <th class="pb-3 text-center">Status</th><th class="pb-3 text-center">Aksi</th>
          </tr></thead>
          <tbody class="divide-y divide-surface-200/50">
            <tr v-for="ar in store.arRecords" :key="ar.id" class="table-row-hover">
              <td class="py-3.5 font-mono text-xs text-white font-medium">{{ ar.id }}</td>
              <td class="py-3.5 text-gray-400 text-xs">{{ ar.date }}</td>
              <td class="py-3.5 text-xs" :class="isOverdue(ar.dueDate) && ar.status !== 'Paid' ? 'text-red-400 font-semibold' : 'text-gray-400'">
                {{ ar.dueDate }}<span v-if="isOverdue(ar.dueDate) && ar.status !== 'Paid'" class="ml-1 text-[9px]">(LEWAT)</span>
              </td>
              <td class="py-3.5 text-gray-200 text-xs font-medium">{{ ar.customerName }}</td>
              <td class="py-3.5 text-purple-400 font-mono text-xs">{{ ar.invoiceRef }}</td>
              <td class="py-3.5 text-right font-mono text-xs text-white">Rp {{ ar.total.toLocaleString('id-ID') }}</td>
              <td class="py-3.5 text-right font-mono text-xs font-bold" :class="ar.remaining > 0 ? 'text-emerald-400' : 'text-gray-600'">
                Rp {{ ar.remaining.toLocaleString('id-ID') }}
              </td>
              <td class="py-3.5 text-center">
                <span v-if="ar.status === 'Paid'" class="badge badge-success text-[10px]">Lunas</span>
                <span v-else-if="ar.status === 'Partial'" class="badge badge-warning text-[10px]">Sebagian</span>
                <span v-else-if="ar.status === 'Overdue'" class="badge badge-danger text-[10px]">Jatuh Tempo</span>
                <span v-else class="badge badge-neutral text-[10px]">Open</span>
              </td>
              <td class="py-3.5 text-center">
                <button v-if="ar.status !== 'Paid'"
                  @click="store.collectAR(ar.id, ar.remaining); showToast(`Pelunasan AR ${ar.id} berhasil!`)"
                  class="text-xs bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 font-medium">
                  Terima Bayar
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ── 4. REKONSILIASI BANK TAB ── -->
    <div v-if="activeTab === 'recon'" class="space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-semibold text-white">Rekonsiliasi Bank</h3>
        <button @click="openReconModal" class="btn-primary text-xs py-1.5 px-3 bg-purple-700 hover:bg-purple-600">
          <Plus :size="13" /> Buat Rekonsiliasi
        </button>
      </div>

      <div v-for="rec in store.bankReconciliations" :key="rec.id" class="card space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <h4 class="text-white font-semibold">{{ rec.id }} — {{ rec.bankAccount }}</h4>
            <p class="text-gray-500 text-xs mt-0.5">Tanggal: {{ rec.date }}</p>
          </div>
          <span v-if="rec.status === 'Completed'" class="badge badge-success text-[10px]">Selesai</span>
          <span v-else class="badge badge-warning text-[10px]">Draft</span>
        </div>
        <div class="grid grid-cols-3 gap-4 text-sm">
          <div class="bg-surface-100/30 p-4 rounded-lg">
            <p class="text-xs text-gray-500">Saldo Bank (Statement)</p>
            <p class="text-emerald-400 font-bold text-lg mt-1">Rp {{ rec.bankBalance.toLocaleString('id-ID') }}</p>
          </div>
          <div class="bg-surface-100/30 p-4 rounded-lg">
            <p class="text-xs text-gray-500">Saldo Buku (Sistem)</p>
            <p class="text-white font-bold text-lg mt-1">Rp {{ rec.bookBalance.toLocaleString('id-ID') }}</p>
          </div>
          <div class="p-4 rounded-lg" :class="rec.difference === 0 ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-amber-500/10 border border-amber-500/20'">
            <p class="text-xs text-gray-500">Selisih</p>
            <p class="font-bold text-lg mt-1" :class="rec.difference === 0 ? 'text-emerald-400' : 'text-amber-400'">
              Rp {{ rec.difference.toLocaleString('id-ID') }}
            </p>
          </div>
        </div>
        <div v-if="rec.notes" class="bg-surface-100/20 p-3 rounded-lg text-xs text-gray-400">{{ rec.notes }}</div>
      </div>

      <div v-if="store.bankReconciliations.length === 0" class="card flex flex-col items-center justify-center py-12 text-gray-500 space-y-2">
        <Building2 :size="32" class="text-gray-600" />
        <p class="text-sm">Belum ada rekonsiliasi bank.</p>
      </div>
    </div>

    <!-- ─────── MODALS ─────── -->

    <!-- JE Detail / Create Modal -->
    <div v-if="jeModal.open" class="fixed inset-0 bg-surface/85 backdrop-blur-sm z-40 flex items-center justify-center p-4 overflow-y-auto" @click.self="jeModal.open = false">
      <div class="bg-surface-50 border border-surface-200 w-full max-w-3xl rounded-xl p-6 shadow-2xl animate-fade-in my-8">
        <div class="flex items-center justify-between border-b border-surface-200 pb-4 mb-5">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <BookOpen :size="18" class="text-purple-400" />
            {{ jeModal.mode === 'view' ? `Detail JE: ${jeModal.data?.id}` : 'Buat Jurnal Entri Baru' }}
          </h3>
          <button @click="jeModal.open = false" class="text-gray-500 hover:text-white">✕</button>
        </div>
        <!-- View -->
        <div v-if="jeModal.mode === 'view' && jeModal.data" class="space-y-4">
          <div class="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <div><p class="text-xs text-gray-500">Tanggal</p><p class="text-gray-200 mt-1">{{ jeModal.data.date }}</p></div>
            <div><p class="text-xs text-gray-500">Referensi</p><p class="text-purple-400 font-mono mt-1">{{ jeModal.data.reference }}</p></div>
            <div><p class="text-xs text-gray-500">Status</p><div class="mt-1"><span :class="jeModal.data.status === 'Posted' ? 'badge badge-success' : 'badge badge-warning'" class="text-[10px]">{{ jeModal.data.status }}</span></div></div>
          </div>
          <p class="text-gray-300 text-sm bg-surface-100/20 p-3 rounded-lg">{{ jeModal.data.description }}</p>
          <div class="border border-surface-200 rounded-lg overflow-hidden">
            <div class="bg-surface-100 p-2.5 px-4 text-xs font-semibold text-gray-400 border-b border-surface-200">Baris Jurnal (Double Entry)</div>
            <table class="w-full text-xs">
              <thead><tr class="border-b border-surface-200 text-gray-500 font-semibold"><th class="p-2.5">Kode COA</th><th class="p-2.5">Nama Akun</th><th class="p-2.5">Keterangan</th><th class="p-2.5 text-right">Debit</th><th class="p-2.5 text-right">Kredit</th></tr></thead>
              <tbody>
                <tr v-for="(l, i) in jeModal.data.lines" :key="i" class="border-b border-surface-200/50">
                  <td class="p-2.5 font-mono text-purple-300">{{ l.coaCode }}</td>
                  <td class="p-2.5 text-white">{{ l.coaName }}</td>
                  <td class="p-2.5 text-gray-400">{{ l.description }}</td>
                  <td class="p-2.5 text-right font-mono" :class="l.debit > 0 ? 'text-blue-400 font-bold' : 'text-gray-600'">{{ l.debit > 0 ? `Rp ${l.debit.toLocaleString('id-ID')}` : '—' }}</td>
                  <td class="p-2.5 text-right font-mono" :class="l.kredit > 0 ? 'text-emerald-400 font-bold' : 'text-gray-600'">{{ l.kredit > 0 ? `Rp ${l.kredit.toLocaleString('id-ID')}` : '—' }}</td>
                </tr>
                <tr class="bg-surface-100/40 font-bold border-t border-surface-200">
                  <td colspan="3" class="p-2.5 text-right text-gray-400 text-xs">TOTAL</td>
                  <td class="p-2.5 text-right font-mono text-blue-400">Rp {{ jeModal.data.totalDebit.toLocaleString('id-ID') }}</td>
                  <td class="p-2.5 text-right font-mono text-emerald-400">Rp {{ jeModal.data.totalKredit.toLocaleString('id-ID') }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <!-- Create -->
        <div v-else-if="jeModal.mode === 'create'" class="space-y-4">
          <div v-if="validErr" class="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg text-xs flex items-center gap-2">
            <AlertCircle :size="14" /><span>{{ validErr }}</span>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="form-label">Referensi Dokumen</label>
              <input type="text" v-model="jeForm.reference" class="input-field" placeholder="SA-xxx / PO-xxx / dll" />
            </div>
            <div>
              <label class="form-label">Dibuat Oleh</label>
              <select v-model="jeForm.createdBy" class="input-field">
                <option>Siti Rahmawati</option><option>Dodi Firmansyah</option>
              </select>
            </div>
            <div class="md:col-span-2">
              <label class="form-label">Deskripsi Jurnal *</label>
              <input type="text" v-model="jeForm.description" class="input-field" placeholder="Keterangan transaksi jurnal" />
            </div>
          </div>
          <div class="flex justify-end">
            <button @click="addJELine" class="btn-secondary text-xs py-1">+ Tambah Baris</button>
          </div>
          <div v-if="jeForm.lines.length > 0" class="border border-surface-200 rounded-lg overflow-hidden">
            <table class="w-full text-xs">
              <thead><tr class="bg-surface-100 border-b border-surface-200 text-gray-500 font-semibold">
                <th class="p-2.5">COA *</th><th class="p-2.5">Keterangan</th>
                <th class="p-2.5 text-right w-32">Debit</th><th class="p-2.5 text-right w-32">Kredit</th>
                <th class="p-2.5 w-8">Del</th>
              </tr></thead>
              <tbody class="divide-y divide-surface-200/50">
                <tr v-for="(line, i) in jeForm.lines" :key="i">
                  <td class="p-2">
                    <select v-model="line.coaCode" class="input-field text-xs py-1" @change="fillCOA(line)">
                      <option value="">-- COA --</option>
                      <option v-for="c in coaList" :key="c.code" :value="c.code">{{ c.code }} — {{ c.name }}</option>
                    </select>
                  </td>
                  <td class="p-2"><input type="text" v-model="line.description" class="input-field text-xs py-1" placeholder="Keterangan baris" /></td>
                  <td class="p-2"><input type="number" v-model.number="line.debit" class="input-field text-xs py-1 text-right font-mono" placeholder="0" /></td>
                  <td class="p-2"><input type="number" v-model.number="line.kredit" class="input-field text-xs py-1 text-right font-mono" placeholder="0" /></td>
                  <td class="p-2 text-center"><button @click="jeForm.lines.splice(i,1)" class="text-red-400 text-xs">✕</button></td>
                </tr>
              </tbody>
              <tfoot>
                <tr class="bg-surface-100/40 border-t border-surface-200 font-bold text-xs">
                  <td colspan="2" class="p-2.5 text-right text-gray-400">TOTAL</td>
                  <td class="p-2.5 text-right font-mono text-blue-400">Rp {{ jeTotalDebit.toLocaleString('id-ID') }}</td>
                  <td class="p-2.5 text-right font-mono text-emerald-400">Rp {{ jeTotalKredit.toLocaleString('id-ID') }}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
          <div v-if="jeForm.lines.length > 0" class="flex items-center gap-2">
            <div class="h-1 flex-1 rounded-full" :class="isBalanced ? 'bg-emerald-500' : 'bg-red-500'"></div>
            <span class="text-xs" :class="isBalanced ? 'text-emerald-400' : 'text-red-400'">
              {{ isBalanced ? '✓ Balance' : `✗ Selisih: Rp ${Math.abs(jeTotalDebit - jeTotalKredit).toLocaleString('id-ID')}` }}
            </span>
          </div>
          <div class="flex gap-3 pt-3 border-t border-surface-200 justify-end">
            <button @click="jeModal.open = false" class="btn-secondary text-sm py-2 px-4">Batal</button>
            <button @click="saveJE('Draft')" class="btn-secondary text-sm py-2 px-4 border-amber-500/30 text-amber-400">Draft</button>
            <button @click="saveJE('Posted')" class="btn-primary text-sm py-2 px-5 bg-purple-700 hover:bg-purple-600">
              <CheckCircle :size="14" /> Post Jurnal
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Reconciliation Modal -->
    <div v-if="reconModal.open" class="fixed inset-0 bg-surface/85 backdrop-blur-sm z-40 flex items-center justify-center p-4" @click.self="reconModal.open = false">
      <div class="bg-surface-50 border border-surface-200 w-full max-w-lg rounded-xl p-6 shadow-2xl animate-fade-in">
        <div class="flex items-center justify-between border-b border-surface-200 pb-4 mb-5">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <GitMerge :size="18" class="text-purple-400" /> Buat Rekonsiliasi Bank
          </h3>
          <button @click="reconModal.open = false" class="text-gray-500 hover:text-white">✕</button>
        </div>
        <div class="space-y-4">
          <div>
            <label class="form-label">Rekening Bank *</label>
            <select v-model="reconForm.bankAccount" class="input-field">
              <option>BCA 123-456-7890</option><option>BNI 987-654-3210</option><option>Mandiri 111-222-3333</option>
            </select>
          </div>
          <div>
            <label class="form-label">Tanggal Rekonsiliasi *</label>
            <input type="date" v-model="reconForm.date" class="input-field" />
          </div>
          <div>
            <label class="form-label">Saldo Bank (Statement) *</label>
            <input type="number" v-model.number="reconForm.bankBalance" class="input-field font-mono" />
          </div>
          <div>
            <label class="form-label">Saldo Buku (Sistem) *</label>
            <input type="number" v-model.number="reconForm.bookBalance" class="input-field font-mono" />
          </div>
          <div class="bg-surface-100/30 p-3 rounded-lg flex items-center justify-between">
            <span class="text-gray-400 text-sm">Selisih:</span>
            <span class="font-bold" :class="Math.abs(reconDiff) < 1 ? 'text-emerald-400' : 'text-amber-400'">
              Rp {{ Math.abs(reconDiff).toLocaleString('id-ID') }}
            </span>
          </div>
          <div>
            <label class="form-label">Catatan / Penjelasan Selisih</label>
            <textarea v-model="reconForm.notes" class="input-field resize-none" rows="2" />
          </div>
        </div>
        <div class="flex gap-3 mt-5 pt-4 border-t border-surface-200 justify-end">
          <button @click="reconModal.open = false" class="btn-secondary text-sm py-2 px-4">Batal</button>
          <button @click="saveRecon" class="btn-primary text-sm py-2 px-5 bg-purple-700 hover:bg-purple-600">
            <CheckCircle :size="14" /> Simpan Rekonsiliasi
          </button>
        </div>
      </div>
    </div>

    <!-- Toast -->
    <transition name="toast">
      <div v-if="toast" class="fixed bottom-6 right-6 z-50 bg-purple-700 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 text-sm font-medium">
        <CheckCircle :size="18" />{{ toast }}
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import {
  BookOpen, Plus, CheckCircle, AlertCircle, Building2, GitMerge,
  ScrollText, Landmark, TrendingUp, RotateCcw
} from 'lucide-vue-next'
import { useAccountingStore, type JournalEntry } from '@/stores/accounting'
import { useMasterDataStore } from '@/stores/masterdata'

const store   = useAccountingStore()
const mdStore = useMasterDataStore()

const activeTab = ref('journal')
const tabs = [
  { id: 'journal', label: 'Jurnal Entri',        icon: ScrollText  },
  { id: 'ap',      label: 'Hutang (AP)',           icon: Landmark    },
  { id: 'ar',      label: 'Piutang (AR)',          icon: TrendingUp  },
  { id: 'recon',   label: 'Rekonsiliasi Bank',    icon: RotateCcw   },
]

const coaList  = computed(() => mdStore.coa.filter(c => c.level === 3 && c.isActive))
const totalAP  = computed(() => store.apRecords.filter(a => a.status !== 'Paid').reduce((s, a) => s + a.remaining, 0))
const totalAR  = computed(() => store.arRecords.filter(a => a.status !== 'Paid').reduce((s, a) => s + a.remaining, 0))

const validErr = ref('')
const toast    = ref('')
function showToast(msg: string) { toast.value = msg; setTimeout(() => toast.value = '', 3000) }
function isOverdue(date: string) { return new Date(date) < new Date() }

// ── JE Modal ─────────────────────────────────────────────────────────────────
const jeModal = reactive({ open: false, mode: 'create' as 'view' | 'create', data: null as JournalEntry | null })
const jeForm  = reactive({ reference: '', description: '', createdBy: 'Siti Rahmawati', lines: [] as any[] })

const jeTotalDebit  = computed(() => jeForm.lines.reduce((s, l) => s + (l.debit || 0), 0))
const jeTotalKredit = computed(() => jeForm.lines.reduce((s, l) => s + (l.kredit || 0), 0))
const isBalanced    = computed(() => Math.abs(jeTotalDebit.value - jeTotalKredit.value) < 0.01)

function openJEModal() { Object.assign(jeForm, { reference: '', description: '', createdBy: 'Siti Rahmawati', lines: [] }); jeModal.mode = 'create'; jeModal.open = true; validErr.value = '' }
function viewJE(je: JournalEntry) { jeModal.data = je; jeModal.mode = 'view'; jeModal.open = true }
function addJELine() { jeForm.lines.push({ coaCode: '', coaName: '', description: '', debit: 0, kredit: 0 }) }
function fillCOA(line: any) {
  const c = mdStore.coa.find(x => x.code === line.coaCode)
  if (c) line.coaName = c.name
}
function saveJE(status: string) {
  validErr.value = ''
  if (!jeForm.description.trim()) { validErr.value = 'Deskripsi jurnal wajib diisi.'; return }
  if (jeForm.lines.length < 2) { validErr.value = 'Minimal 2 baris jurnal diperlukan.'; return }
  if (!isBalanced.value) { validErr.value = 'Debit dan Kredit harus balance (sama).'; return }
  store.addJournal({
    ...jeForm,
    totalDebit: jeTotalDebit.value,
    totalKredit: jeTotalKredit.value,
    status: status as any,
  })
  jeModal.open = false
  showToast(status === 'Posted' ? 'Jurnal berhasil di-posting!' : 'Jurnal disimpan sebagai Draft.')
}

// ── Recon Modal ───────────────────────────────────────────────────────────────
const reconModal = reactive({ open: false })
const reconForm  = reactive({ date: new Date().toISOString().split('T')[0], bankAccount: 'BCA 123-456-7890', bankBalance: 0, bookBalance: 0, notes: '', status: 'Draft' as 'Draft' | 'Completed' })
const reconDiff  = computed(() => reconForm.bankBalance - reconForm.bookBalance)

function openReconModal() { Object.assign(reconForm, { date: new Date().toISOString().split('T')[0], bankAccount: 'BCA 123-456-7890', bankBalance: 0, bookBalance: 0, notes: '' }); reconModal.open = true }
function saveRecon() {
  store.addReconciliation({ ...reconForm, difference: reconDiff.value, status: 'Draft' })
  reconModal.open = false
  showToast('Rekonsiliasi bank berhasil dibuat!')
}
</script>

<style scoped>
.form-label { @apply block text-xs text-gray-400 mb-1.5 font-semibold; }
.toast-enter-active, .toast-leave-active { transition: all 0.35s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(12px); }
</style>

<template>
  <div class="space-y-6 animate-fade-in pb-12">
    <!-- Header -->
    <div class="flex items-center justify-between flex-wrap gap-4">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-xl flex items-center justify-center shadow-glow"
          style="background: linear-gradient(135deg, #64748b, #475569)">
          <Settings :size="24" class="text-white" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-white">Administrasi & Sistem</h1>
          <p class="text-gray-500 text-sm mt-0.5">
            PT Kusuma Sarana Pangan — Manajemen user, role akses, log sistem, dan konfigurasi perusahaan.
          </p>
        </div>
      </div>
      <div class="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-lg">
        <ShieldAlert :size="14" class="text-amber-400" />
        <span class="text-xs text-amber-400 font-medium">Mode Admin — Hati-hati!</span>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="card hover:border-slate-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Total User</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold text-white">{{ users.length }}</p>
          <span class="text-xs text-emerald-400">{{ users.filter(u=>u.status==='Aktif').length }} aktif</span>
        </div>
      </div>
      <div class="card hover:border-slate-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Role Aktif</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold text-white">{{ roles.length }}</p>
          <span class="text-xs text-gray-500">role</span>
        </div>
      </div>
      <div class="card hover:border-slate-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Log Hari Ini</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-2xl font-bold text-white">{{ systemLogs.length }}</p>
          <span class="text-xs" :class="systemLogs.some(l=>l.level==='ERROR') ? 'text-red-400' : 'text-emerald-400'">
            {{ systemLogs.filter(l=>l.level==='ERROR').length }} error
          </span>
        </div>
      </div>
      <div class="card hover:border-slate-500/20 transition-all duration-300">
        <p class="text-xs text-gray-500 uppercase font-semibold tracking-wider">Versi Sistem</p>
        <div class="flex items-baseline gap-2 mt-2">
          <p class="text-xl font-bold text-white">v2.1.0</p>
          <span class="badge badge-success text-[10px]">Stable</span>
        </div>
      </div>
    </div>

    <!-- Tabs -->
    <div class="flex border-b border-surface-200 overflow-x-auto gap-1 scrollbar-none">
      <button v-for="tab in tabs" :key="tab.id" @click="activeTab = tab.id"
        class="px-4 py-3 text-sm font-medium transition-all border-b-2 whitespace-nowrap flex items-center gap-2"
        :class="activeTab === tab.id
          ? 'border-slate-400 text-slate-300 bg-slate-500/5'
          : 'border-transparent text-gray-400 hover:text-white hover:bg-surface-50'">
        <component :is="tab.icon" :size="16" />{{ tab.label }}
      </button>
    </div>

    <!-- ── 1. MANAJEMEN USER TAB ── -->
    <div v-if="activeTab === 'users'" class="card space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-semibold text-white">Daftar Pengguna Sistem</h3>
        <button @click="openUserModal" class="btn-primary text-xs py-1.5 px-3 bg-slate-700 hover:bg-slate-600">
          <Plus :size="13" /> Tambah User
        </button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead><tr class="border-b border-surface-200 text-gray-500 text-xs">
            <th class="pb-3">Username / Nama</th><th class="pb-3">Email</th><th class="pb-3">Role</th>
            <th class="pb-3">Departemen</th><th class="pb-3">Terakhir Login</th>
            <th class="pb-3 text-center">Status</th><th class="pb-3 text-center">Aksi</th>
          </tr></thead>
          <tbody class="divide-y divide-surface-200/50">
            <tr v-for="user in users" :key="user.id" class="table-row-hover">
              <td class="py-3.5">
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                    :style="`background: ${user.avatarColor}`">
                    {{ user.name.charAt(0) }}
                  </div>
                  <div>
                    <div class="text-white font-medium text-xs">{{ user.name }}</div>
                    <div class="text-gray-500 text-[10px] font-mono">@{{ user.username }}</div>
                  </div>
                </div>
              </td>
              <td class="py-3.5 text-gray-400 text-xs">{{ user.email }}</td>
              <td class="py-3.5">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold"
                  :class="{
                    'bg-red-500/15 text-red-400': user.role === 'Super Admin',
                    'bg-indigo-500/15 text-indigo-400': user.role === 'Admin',
                    'bg-amber-500/15 text-amber-400': user.role === 'Manager',
                    'bg-blue-500/15 text-blue-400': user.role === 'Staff',
                    'bg-gray-500/15 text-gray-400': user.role === 'Read Only',
                  }">{{ user.role }}</span>
              </td>
              <td class="py-3.5 text-gray-400 text-xs">{{ user.department }}</td>
              <td class="py-3.5 text-gray-500 text-xs font-mono">{{ user.lastLogin }}</td>
              <td class="py-3.5 text-center">
                <span v-if="user.status === 'Aktif'" class="badge badge-success text-[10px]">Aktif</span>
                <span v-else class="badge badge-neutral text-[10px]">Tidak Aktif</span>
              </td>
              <td class="py-3.5 text-center">
                <div class="flex items-center justify-center gap-2">
                  <button @click="editUser(user)" class="text-xs text-slate-400 hover:text-white">Edit</button>
                  <button v-if="user.role !== 'Super Admin'"
                    @click="toggleUserStatus(user.id)"
                    class="text-xs text-amber-400 hover:text-amber-300">
                    {{ user.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan' }}
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ── 2. ROLE & AKSES TAB ── -->
    <div v-if="activeTab === 'roles'" class="space-y-4">
      <div v-for="role in roles" :key="role.name" class="card space-y-3">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <span class="px-3 py-1 rounded-full text-xs font-bold" :class="role.badgeClass">{{ role.name }}</span>
            <span class="text-gray-400 text-xs">{{ role.userCount }} pengguna</span>
          </div>
          <p class="text-gray-500 text-xs">{{ role.description }}</p>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-2">
          <div v-for="perm in role.permissions" :key="perm.module"
            class="flex items-center gap-2 p-2 rounded-lg bg-surface-100/20 border border-surface-200/40">
            <div class="w-5 h-5 rounded flex items-center justify-center shrink-0"
              :class="perm.access === 'Full' ? 'bg-emerald-500/20' : perm.access === 'Read' ? 'bg-blue-500/20' : 'bg-gray-500/20'">
              <CheckCircle v-if="perm.access === 'Full'" :size="12" class="text-emerald-400" />
              <Eye v-else-if="perm.access === 'Read'" :size="12" class="text-blue-400" />
              <XCircle v-else :size="12" class="text-gray-600" />
            </div>
            <div>
              <p class="text-white text-[10px] font-medium">{{ perm.module }}</p>
              <p class="text-gray-500 text-[9px]">{{ perm.access }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ── 3. LOG SISTEM TAB ── -->
    <div v-if="activeTab === 'logs'" class="card space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-semibold text-white">Log Aktivitas Sistem</h3>
        <div class="flex gap-2">
          <button v-for="lvl in ['ALL', 'INFO', 'WARN', 'ERROR']" :key="lvl"
            @click="logFilter = lvl"
            class="text-xs px-3 py-1.5 rounded-full border transition-all"
            :class="logFilter === lvl ? 'bg-slate-500/20 border-slate-400 text-slate-300' : 'border-surface-200 text-gray-500 hover:text-white'">
            {{ lvl }}
          </button>
        </div>
      </div>
      <div class="space-y-1.5 max-h-96 overflow-y-auto scrollbar-thin">
        <div v-for="log in filteredLogs" :key="log.id"
          class="flex items-start gap-3 p-2.5 rounded-lg font-mono text-xs"
          :class="{
            'bg-red-500/10 border border-red-500/20': log.level === 'ERROR',
            'bg-amber-500/10 border border-amber-500/20': log.level === 'WARN',
            'bg-surface-100/20 border border-surface-200/40': log.level === 'INFO',
          }">
          <span class="shrink-0 font-bold w-12 text-center rounded px-1"
            :class="{ 'text-red-400': log.level==='ERROR', 'text-amber-400': log.level==='WARN', 'text-blue-400': log.level==='INFO' }">
            {{ log.level }}
          </span>
          <span class="text-gray-500 shrink-0 w-36">{{ log.time }}</span>
          <span class="text-gray-400 shrink-0 w-20">{{ log.module }}</span>
          <span class="text-gray-200 flex-1">{{ log.message }}</span>
          <span v-if="log.user" class="text-gray-500 shrink-0">{{ log.user }}</span>
        </div>
      </div>
    </div>

    <!-- ── 4. KONFIGURASI TAB ── -->
    <div v-if="activeTab === 'config'" class="space-y-6">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Company Config -->
        <div class="card space-y-4">
          <h3 class="text-sm font-semibold text-white flex items-center gap-2">
            <Building2 :size="16" class="text-slate-400" /> Informasi Perusahaan
          </h3>
          <div class="space-y-3">
            <div v-for="field in companyFields" :key="field.label">
              <label class="block text-xs text-gray-500 mb-1">{{ field.label }}</label>
              <input v-model="field.value" type="text" class="input-field text-sm" />
            </div>
          </div>
          <button @click="showToast('Konfigurasi perusahaan berhasil disimpan!')" class="btn-primary text-xs py-2 w-full justify-center bg-slate-700 hover:bg-slate-600">
            <Save :size="13" /> Simpan Konfigurasi
          </button>
        </div>

        <!-- System Config -->
        <div class="space-y-4">
          <div class="card space-y-4">
            <h3 class="text-sm font-semibold text-white flex items-center gap-2">
              <Cog :size="16" class="text-slate-400" /> Pengaturan Sistem
            </h3>
            <div class="space-y-3">
              <div v-for="toggle in systemToggles" :key="toggle.label" class="flex items-center justify-between">
                <div>
                  <p class="text-gray-200 text-sm">{{ toggle.label }}</p>
                  <p class="text-gray-500 text-xs">{{ toggle.desc }}</p>
                </div>
                <button @click="toggle.enabled = !toggle.enabled"
                  class="w-12 h-6 rounded-full transition-all relative"
                  :class="toggle.enabled ? 'bg-emerald-600' : 'bg-surface-200'">
                  <div class="absolute top-1 w-4 h-4 rounded-full bg-white transition-all"
                    :class="toggle.enabled ? 'left-7' : 'left-1'"></div>
                </button>
              </div>
            </div>
          </div>

          <div class="card space-y-4">
            <h3 class="text-sm font-semibold text-white flex items-center gap-2">
              <Database :size="16" class="text-slate-400" /> Status Sistem & Database
            </h3>
            <div class="space-y-2">
              <div v-for="s in systemStatus" :key="s.name" class="flex items-center justify-between p-2.5 rounded-lg bg-surface-100/20">
                <div class="flex items-center gap-2">
                  <div class="w-2 h-2 rounded-full" :class="s.ok ? 'bg-emerald-500' : 'bg-red-500'"></div>
                  <span class="text-gray-300 text-xs">{{ s.name }}</span>
                </div>
                <span class="text-xs font-mono" :class="s.ok ? 'text-emerald-400' : 'text-red-400'">{{ s.value }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- User Modal -->
    <div v-if="userModal.open" class="fixed inset-0 bg-surface/85 backdrop-blur-sm z-40 flex items-center justify-center p-4" @click.self="userModal.open = false">
      <div class="bg-surface-50 border border-surface-200 w-full max-w-lg rounded-xl p-6 shadow-2xl animate-fade-in">
        <div class="flex items-center justify-between border-b border-surface-200 pb-4 mb-5">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <UserPlus :size="18" class="text-slate-400" />
            {{ userModal.mode === 'add' ? 'Tambah User Baru' : 'Edit User' }}
          </h3>
          <button @click="userModal.open = false" class="text-gray-500 hover:text-white">✕</button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="md:col-span-2">
            <label class="form-label">Nama Lengkap *</label>
            <input type="text" v-model="userForm.name" class="input-field" placeholder="Nama pengguna" />
          </div>
          <div>
            <label class="form-label">Username *</label>
            <input type="text" v-model="userForm.username" class="input-field" placeholder="username_unik" />
          </div>
          <div>
            <label class="form-label">Email *</label>
            <input type="email" v-model="userForm.email" class="input-field" />
          </div>
          <div>
            <label class="form-label">Role *</label>
            <select v-model="userForm.role" class="input-field">
              <option>Super Admin</option><option>Admin</option><option>Manager</option>
              <option>Staff</option><option>Read Only</option>
            </select>
          </div>
          <div>
            <label class="form-label">Departemen *</label>
            <select v-model="userForm.department" class="input-field">
              <option>Gudang & Logistik</option><option>Produksi</option><option>Keuangan</option>
              <option>Pembelian</option><option>Penjualan</option><option>IT & Sistem</option>
            </select>
          </div>
          <div v-if="userModal.mode === 'add'" class="md:col-span-2">
            <label class="form-label">Password Sementara *</label>
            <input type="password" v-model="userForm.password" class="input-field" placeholder="Min. 8 karakter" />
          </div>
        </div>
        <div class="flex gap-3 mt-5 pt-4 border-t border-surface-200 justify-end">
          <button @click="userModal.open = false" class="btn-secondary text-sm py-2 px-4">Batal</button>
          <button @click="saveUser" class="btn-primary text-sm py-2 px-5 bg-slate-700 hover:bg-slate-600">
            <CheckCircle :size="14" /> Simpan
          </button>
        </div>
      </div>
    </div>

    <!-- Toast -->
    <transition name="toast">
      <div v-if="toast" class="fixed bottom-6 right-6 z-50 bg-slate-700 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 text-sm font-medium">
        <CheckCircle :size="18" />{{ toast }}
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import {
  Settings, Plus, CheckCircle, XCircle, Eye, ShieldAlert,
  Building2, Save, Cog, Database, UserPlus, Users, Shield, ScrollText, SlidersHorizontal
} from 'lucide-vue-next'

const activeTab  = ref('users')
const logFilter  = ref('ALL')
const toast      = ref('')
function showToast(msg: string) { toast.value = msg; setTimeout(() => toast.value = '', 3000) }

const tabs = [
  { id: 'users',  label: 'Manajemen User',  icon: Users          },
  { id: 'roles',  label: 'Role & Akses',    icon: Shield         },
  { id: 'logs',   label: 'Log Sistem',      icon: ScrollText     },
  { id: 'config', label: 'Konfigurasi',     icon: SlidersHorizontal },
]

// ── Users ─────────────────────────────────────────────────────────────────────
const users = ref([
  { id: 'USR-001', name: 'Super Admin', username: 'superadmin', email: 'admin@ksp.co.id', role: 'Super Admin', department: 'IT & Sistem', status: 'Aktif', lastLogin: '2026-06-15 08:00', avatarColor: '#ef4444' },
  { id: 'USR-002', name: 'Siti Rahmawati', username: 'siti.rm', email: 'siti@ksp.co.id', role: 'Manager', department: 'Keuangan', status: 'Aktif', lastLogin: '2026-06-15 08:30', avatarColor: '#8b5cf6' },
  { id: 'USR-003', name: 'Ridho A. Bimantara', username: 'ridho.ab', email: 'ridho@ksp.co.id', role: 'Manager', department: 'Gudang & Logistik', status: 'Aktif', lastLogin: '2026-06-15 07:15', avatarColor: '#10b981' },
  { id: 'USR-004', name: 'Lia Permatasari', username: 'lia.ps', email: 'lia@ksp.co.id', role: 'Staff', department: 'Penjualan', status: 'Aktif', lastLogin: '2026-06-14 16:00', avatarColor: '#f59e0b' },
  { id: 'USR-005', name: 'Dodi Firmansyah', username: 'dodi.fs', email: 'dodi@ksp.co.id', role: 'Staff', department: 'Pembelian', status: 'Aktif', lastLogin: '2026-06-15 09:00', avatarColor: '#0ea5e9' },
  { id: 'USR-006', name: 'Auditor Eksternal', username: 'auditor.ext', email: 'audit@ext.co.id', role: 'Read Only', department: 'Eksternal', status: 'Tidak Aktif', lastLogin: '2026-04-10 09:30', avatarColor: '#64748b' },
])

function toggleUserStatus(id: string) {
  const u = users.value.find(u => u.id === id)
  if (u) { u.status = u.status === 'Aktif' ? 'Tidak Aktif' : 'Aktif'; showToast(`Status user ${u.name} berhasil diubah!`) }
}

// ── User Modal ─────────────────────────────────────────────────────────────────
const userModal = reactive({ open: false, mode: 'add' as 'add' | 'edit', id: '' })
const userForm  = reactive({ name: '', username: '', email: '', role: 'Staff', department: '', password: '' })

function openUserModal() {
  Object.assign(userForm, { name: '', username: '', email: '', role: 'Staff', department: '', password: '' })
  userModal.mode = 'add'; userModal.open = true
}
function editUser(user: any) {
  Object.assign(userForm, { name: user.name, username: user.username, email: user.email, role: user.role, department: user.department, password: '' })
  userModal.id = user.id; userModal.mode = 'edit'; userModal.open = true
}
function saveUser() {
  if (!userForm.name.trim() || !userForm.email.trim()) { showToast('Nama dan email wajib diisi!'); return }
  if (userModal.mode === 'add') {
    const colors = ['#6366f1', '#f59e0b', '#10b981', '#0ea5e9', '#8b5cf6', '#ef4444']
    users.value.unshift({
      id: `USR-${(users.value.length + 1).toString().padStart(3, '0')}`,
      ...userForm, status: 'Aktif',
      lastLogin: '—', avatarColor: colors[Math.floor(Math.random() * colors.length)]
    })
  } else {
    const u = users.value.find(u => u.id === userModal.id)
    if (u) Object.assign(u, { name: userForm.name, username: userForm.username, email: userForm.email, role: userForm.role, department: userForm.department })
  }
  userModal.open = false
  showToast(`User ${userForm.name} berhasil ${userModal.mode === 'add' ? 'ditambahkan' : 'diperbarui'}!`)
}

// ── Roles ─────────────────────────────────────────────────────────────────────
const roles = [
  {
    name: 'Super Admin', badgeClass: 'bg-red-500/15 text-red-400', userCount: 1,
    description: 'Akses penuh ke seluruh sistem termasuk konfigurasi',
    permissions: [
      { module: 'Dashboard', access: 'Full' }, { module: 'Master Data', access: 'Full' },
      { module: 'Inventory', access: 'Full' }, { module: 'Purchasing', access: 'Full' },
      { module: 'Sales', access: 'Full' }, { module: 'Produksi', access: 'Full' },
      { module: 'Akuntansi', access: 'Full' }, { module: 'Admin', access: 'Full' },
    ]
  },
  {
    name: 'Manager', badgeClass: 'bg-amber-500/15 text-amber-400', userCount: 2,
    description: 'Akses ke semua modul, dapat approve dokumen',
    permissions: [
      { module: 'Dashboard', access: 'Full' }, { module: 'Master Data', access: 'Read' },
      { module: 'Inventory', access: 'Full' }, { module: 'Purchasing', access: 'Full' },
      { module: 'Sales', access: 'Full' }, { module: 'Produksi', access: 'Full' },
      { module: 'Akuntansi', access: 'Read' }, { module: 'Approval', access: 'Full' },
    ]
  },
  {
    name: 'Staff', badgeClass: 'bg-blue-500/15 text-blue-400', userCount: 2,
    description: 'Akses input transaksi, tidak bisa approve',
    permissions: [
      { module: 'Dashboard', access: 'Read' }, { module: 'Master Data', access: 'Read' },
      { module: 'Inventory', access: 'Full' }, { module: 'Purchasing', access: 'Full' },
      { module: 'Sales', access: 'Full' }, { module: 'Produksi', access: 'Read' },
      { module: 'Akuntansi', access: 'None' }, { module: 'Approval', access: 'None' },
    ]
  },
  {
    name: 'Read Only', badgeClass: 'bg-gray-500/15 text-gray-400', userCount: 1,
    description: 'Hanya bisa melihat data, tanpa input',
    permissions: [
      { module: 'Dashboard', access: 'Read' }, { module: 'Master Data', access: 'Read' },
      { module: 'Inventory', access: 'Read' }, { module: 'Purchasing', access: 'Read' },
      { module: 'Sales', access: 'Read' }, { module: 'Produksi', access: 'Read' },
      { module: 'Akuntansi', access: 'Read' }, { module: 'Admin', access: 'None' },
    ]
  },
]

// ── System Logs ───────────────────────────────────────────────────────────────
const systemLogs = ref([
  { id: 1, level: 'INFO', time: '2026-06-15 09:18:32', module: '[AUTH]', message: 'Login sukses: ridho.ab dari 192.168.1.22', user: 'ridho.ab' },
  { id: 2, level: 'INFO', time: '2026-06-15 09:05:14', module: '[INVENTORY]', message: 'Stock Opname SO-202606-0001 berhasil diposting', user: 'siti.rm' },
  { id: 3, level: 'WARN', time: '2026-06-15 08:55:00', module: '[SYSTEM]', message: 'Database response time > 500ms (avg: 620ms)', user: null },
  { id: 4, level: 'INFO', time: '2026-06-15 08:30:21', module: '[PURCHASING]', message: 'PO-202606-0003 dikirim ke approval', user: 'dodi.fs' },
  { id: 5, level: 'ERROR', time: '2026-06-15 08:10:00', module: '[SYNC]', message: 'Gagal sinkronisasi data ke ERP legacy (timeout 30s)', user: null },
  { id: 6, level: 'INFO', time: '2026-06-15 07:00:00', module: '[SYSTEM]', message: 'Backup otomatis database selesai (4.2 GB)', user: null },
  { id: 7, level: 'INFO', time: '2026-06-14 17:30:00', module: '[SALES]', message: 'SO-202606-0003 dibuat oleh lia.ps', user: 'lia.ps' },
  { id: 8, level: 'WARN', time: '2026-06-14 16:45:00', module: '[AUTH]', message: 'Percobaan login gagal 3x: auditor.ext', user: null },
])

const filteredLogs = computed(() =>
  logFilter.value === 'ALL' ? systemLogs.value : systemLogs.value.filter(l => l.level === logFilter.value)
)

// ── Config ────────────────────────────────────────────────────────────────────
const companyFields = ref([
  { label: 'Nama Perusahaan', value: 'PT Kusuma Sarana Pangan' },
  { label: 'NPWP Perusahaan', value: '01.234.567.8-901.000' },
  { label: 'Alamat Kantor', value: 'Jl. Industri Barat No. 1, Tangerang' },
  { label: 'Mata Uang Default', value: 'IDR (Rupiah)' },
  { label: 'Timezone', value: 'Asia/Jakarta (WIB, UTC+7)' },
])

const systemToggles = ref([
  { label: 'Notifikasi Stok Kritis', desc: 'Kirim email/notif saat stok di bawah minimum', enabled: true },
  { label: 'Approval Wajib untuk PO', desc: 'Semua PO harus mendapat persetujuan manager', enabled: true },
  { label: 'Approval Wajib untuk SO', desc: 'Semua SO harus mendapat persetujuan manager', enabled: true },
  { label: 'Audit Trail Lengkap', desc: 'Catat semua perubahan data ke log sistem', enabled: true },
  { label: 'Mode Maintenance', desc: 'Kunci akses semua user kecuali Super Admin', enabled: false },
])

const systemStatus = [
  { name: 'Database (PostgreSQL)', ok: true, value: 'Online — 42ms' },
  { name: 'API Backend (FastAPI)', ok: true, value: 'Online — v1.8.2' },
  { name: 'AI Service', ok: true, value: 'Online — GPU 23%' },
  { name: 'File Storage', ok: true, value: '68 GB / 200 GB' },
  { name: 'Backup Service', ok: true, value: 'Terakhir: 07:00 WIB' },
  { name: 'Legacy ERP Sync', ok: false, value: 'Error — Timeout' },
]
</script>

<style scoped>
.form-label { @apply block text-xs text-gray-400 mb-1.5 font-semibold; }
.toast-enter-active, .toast-leave-active { transition: all 0.35s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(12px); }
</style>

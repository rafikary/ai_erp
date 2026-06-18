<template>
  <div class="space-y-6">
    <!-- Penjelasan Halaman / Banner Edukasi -->
    <div class="card bg-brand-500/10 border border-brand-500/25 p-5 flex items-start gap-4">
      <div class="w-10 h-10 rounded-lg bg-brand-500/20 flex items-center justify-center shrink-0">
        <Layers :size="20" class="text-brand-400" />
      </div>
      <div>
        <h4 class="text-sm font-semibold text-white">Panduan Penggunaan: Mesin Metadata</h4>
        <p class="text-xs text-gray-400 leading-relaxed mt-1">
          Halaman ini digunakan untuk mendefinisikan entitas (tabel), kolom data (fields), aturan validasi data, serta relasi (hubungan) antar tabel dalam database ERP. 
          Struktur ini menjadi **blueprint (cetak biru) utama** bagi AI untuk memahami skema database dan membantu Anda dalam menganalisis data secara akurat.
        </p>
      </div>
    </div>

    <!-- Header -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-xl flex items-center justify-center shadow-glow-sm"
          style="background: linear-gradient(135deg,#8b5cf6,#6366f1)">
          <Layers :size="24" class="text-white" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-white">Mesin Metadata</h1>
          <p class="text-gray-500 text-sm mt-0.5">Definisikan entitas, kolom, dan relasi — AI menggunakan ini sebagai panduan konteks data</p>
        </div>
      </div>
      <button class="btn-primary" @click="openNewEntity">
        <Plus :size="14" /> Entitas Baru
      </button>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-4 gap-6">
      <!-- Entity list -->
      <div class="xl:col-span-1 space-y-3">
        <div class="relative">
          <Search :size="13" class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input v-model="entitySearch" class="input-field pl-8 text-sm" placeholder="Cari entitas..." />
        </div>

        <div class="space-y-1">
          <button
            v-for="entity in filteredEntities"
            :key="entity.id"
            :class="[
              'w-full text-left px-3 py-3 rounded-xl border transition-all duration-200',
              selectedEntityId === entity.id
                ? 'bg-brand-500/15 border-brand-500/40 shadow-glow-sm'
                : 'bg-surface-50 border-surface-200 hover:border-brand-500/30 hover:bg-surface-100'
            ]"
            @click="selectedEntityId = entity.id"
          >
            <div class="flex items-center gap-2">
              <Database :size="13" class="text-brand-400 shrink-0" />
              <span class="text-sm font-medium text-gray-200 truncate">{{ entity.label }}</span>
            </div>
            <div class="flex items-center gap-2 mt-1">
              <span class="badge badge-neutral text-xs">{{ entity.fields.length }} kolom</span>
              <span v-if="entity.module" class="badge badge-info text-xs">{{ entity.module }}</span>
            </div>
          </button>

          <div v-if="!filteredEntities.length" class="text-center py-8 text-xs text-gray-600">
            Tidak ada entitas yang ditemukan
          </div>
        </div>
      </div>

      <!-- Entity editor -->
      <div class="xl:col-span-3 space-y-4">
        <div v-if="!currentEntity" class="card flex flex-col items-center justify-center py-20 text-center">
          <Layers :size="32" class="text-gray-600 mb-3" />
          <p class="text-gray-500 text-sm">Pilih entitas untuk melihat dan mengedit, atau buat entitas baru</p>
        </div>

        <template v-else>
          <!-- Entity header -->
          <div class="card">
            <div class="flex items-start justify-between mb-4">
              <div class="flex-1 grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs text-gray-500 mb-1">Nama Entitas (CamelCase)</label>
                  <input v-model="currentEntity.name" class="input-field text-sm font-mono" />
                </div>
                <div>
                  <label class="block text-xs text-gray-500 mb-1">Label Tampilan</label>
                  <input v-model="currentEntity.label" class="input-field text-sm" />
                </div>
                <div>
                  <label class="block text-xs text-gray-500 mb-1">Nama Tabel Database</label>
                  <input v-model="currentEntity.tableName" class="input-field text-sm font-mono" />
                </div>
                <div>
                  <label class="block text-xs text-gray-500 mb-1">Modul ERP</label>
                  <select v-model="currentEntity.module" class="input-field text-sm">
                    <option value="">— tidak ada —</option>
                    <option v-for="m in modules" :key="m" :value="m">{{ m }}</option>
                  </select>
                </div>
                <div class="col-span-2">
                  <label class="block text-xs text-gray-500 mb-1">Deskripsi Fungsional</label>
                  <input v-model="currentEntity.description" class="input-field text-sm" />
                </div>
              </div>
              <div class="flex gap-2 ml-4 shrink-0">
                <button class="btn-primary text-xs py-2" @click="generateSQL">
                  <Sparkles :size="12" /> Buat SQL DDL
                </button>
                <button class="btn-ghost p-2" @click="deleteEntity">
                  <Trash2 :size="14" class="text-red-400" />
                </button>
              </div>
            </div>
          </div>

          <!-- Fields table -->
          <div class="card p-0 overflow-hidden">
            <div class="flex items-center justify-between px-5 py-3 border-b border-surface-200">
              <h3 class="text-sm font-semibold text-white flex items-center gap-2">
                <Columns :size="14" class="text-brand-400" />
                Daftar Kolom (Fields)
                <span class="badge badge-neutral">{{ currentEntity.fields.length }}</span>
              </h3>
              <button class="btn-secondary text-xs py-1.5" @click="addField">
                <Plus :size="12" /> Tambah Kolom
              </button>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-xs">
                <thead class="bg-surface-100">
                  <tr>
                    <th class="text-left px-4 py-2.5 text-gray-500 font-medium w-1/4">Nama Kolom (snake_case)</th>
                    <th class="text-left px-4 py-2.5 text-gray-500 font-medium w-1/4">Label Tampilan</th>
                    <th class="text-left px-4 py-2.5 text-gray-500 font-medium w-1/6">Tipe Data</th>
                    <th class="text-center px-4 py-2.5 text-gray-500 font-medium w-12">Wajib (Req)</th>
                    <th class="text-left px-4 py-2.5 text-gray-500 font-medium w-1/6">Nilai Default</th>
                    <th class="text-left px-4 py-2.5 text-gray-500 font-medium w-1/4">Aturan Validasi (Regex/Min/Max)</th>
                    <th class="px-4 py-2.5 w-10" />
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="field in currentEntity.fields"
                    :key="field.id"
                    class="border-t border-surface-200 table-row-hover"
                  >
                    <td class="px-4 py-2.5">
                      <input v-model="field.name" class="input-field text-xs py-1 font-mono" />
                    </td>
                    <td class="px-4 py-2.5">
                      <input v-model="field.label" class="input-field text-xs py-1" />
                    </td>
                    <td class="px-4 py-2.5">
                      <select v-model="field.type" class="input-field text-xs py-1">
                        <option v-for="t in fieldTypes" :key="t" :value="t">{{ t }}</option>
                      </select>
                    </td>
                    <td class="px-4 py-2.5 text-center">
                      <input type="checkbox" v-model="field.required" class="w-4 h-4 rounded text-brand-500" />
                    </td>
                    <td class="px-4 py-2.5">
                      <input v-model="field.defaultValue" class="input-field text-xs py-1" placeholder="—" />
                    </td>
                    <td class="px-4 py-2.5">
                      <input v-model="field.validationRule" class="input-field text-xs py-1 font-mono" placeholder="Contoh: regex/min:0" />
                    </td>
                    <td class="px-4 py-2.5 text-center">
                      <button class="p-1.5 text-gray-600 hover:text-red-400 transition-colors" @click="removeField(field.id)">
                        <Trash2 :size="12" />
                      </button>
                    </td>
                  </tr>
                  <tr v-if="!currentEntity.fields.length">
                    <td colspan="7" class="px-4 py-8 text-center text-gray-600">Belum ada kolom — klik "Tambah Kolom"</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Relationships -->
          <div class="card p-0 overflow-hidden">
            <div class="flex items-center justify-between px-5 py-3 border-b border-surface-200">
              <h3 class="text-sm font-semibold text-white flex items-center gap-2">
                <GitBranch :size="14" class="text-brand-400" />
                Relasi Hubungan (Relationships)
                <span class="badge badge-neutral">{{ currentEntity.relationships.length }}</span>
              </h3>
              <button class="btn-secondary text-xs py-1.5" @click="addRelationship">
                <Plus :size="12" /> Tambah Relasi
              </button>
            </div>
            <div class="divide-y divide-surface-200">
              <div
                v-for="rel in currentEntity.relationships"
                :key="rel.id"
                class="flex items-center gap-4 px-5 py-3 table-row-hover"
              >
                <div class="flex items-center gap-2">
                  <span class="font-mono text-brand-300 text-xs">{{ currentEntity.name }}</span>
                  <ArrowRight :size="12" class="text-gray-500" />
                  <span class="badge badge-neutral text-xs font-mono">{{ rel.type }}</span>
                  <ArrowRight :size="12" class="text-gray-500" />
                  <span class="font-mono text-violet-300 text-xs">{{ rel.toEntity }}</span>
                </div>
                <span class="text-xs text-gray-600 ml-2">via kolom <span class="font-mono text-amber-400">{{ rel.fieldName }}</span></span>
                <p class="text-xs text-gray-600 flex-1">{{ rel.description }}</p>
                <button class="p-1 text-gray-600 hover:text-red-400 transition-colors" @click="removeRelationship(rel.id)">
                  <Trash2 :size="12" />
                </button>
              </div>
              <div v-if="!currentEntity.relationships.length" class="px-5 py-8 text-center text-xs text-gray-600">
                Belum ada relasi yang didefinisikan
              </div>
            </div>
          </div>

          <!-- Generated SQL panel -->
          <div v-if="generatedSQL" class="card">
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-sm font-semibold text-white flex items-center gap-2">
                <Code2 :size="14" class="text-emerald-400" />
                SQL DDL Hasil Pembuatan
              </h3>
              <button class="btn-ghost text-xs" @click="copySQL">
                <Copy :size="12" /> {{ copied ? 'Tersalin!' : 'Salin Kode' }}
              </button>
            </div>
            <pre class="text-xs font-mono text-emerald-300 bg-surface-100 rounded-lg p-4 overflow-x-auto whitespace-pre-wrap">{{ generatedSQL }}</pre>
          </div>
        </template>
      </div>
    </div>

    <!-- New Entity Modal -->
    <div v-if="showNewModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div class="w-full max-w-md bg-surface-50 border border-surface-200 rounded-2xl shadow-card p-6 animate-fade-in">
        <h2 class="text-lg font-bold text-white mb-4">Buat Entitas Baru</h2>
        <div class="space-y-3">
          <div>
            <label class="block text-xs text-gray-500 mb-1">Nama Entitas <span class="text-red-400">*</span></label>
            <input v-model="newEntityForm.name" class="input-field text-sm font-mono" placeholder="PurchaseOrder" />
          </div>
          <div>
            <label class="block text-xs text-gray-500 mb-1">Label Tampilan</label>
            <input v-model="newEntityForm.label" class="input-field text-sm" placeholder="Purchase Order" />
          </div>
          <div>
            <label class="block text-xs text-gray-500 mb-1">Nama Tabel Database</label>
            <input v-model="newEntityForm.tableName" class="input-field text-sm font-mono" placeholder="purchase_orders" />
          </div>
          <div>
            <label class="block text-xs text-gray-500 mb-1">Deskripsi Fungsional</label>
            <input v-model="newEntityForm.description" class="input-field text-sm" placeholder="Modul pembelian produk supplier" />
          </div>
        </div>
        <div class="flex gap-2 mt-5">
          <button class="btn-primary flex-1 justify-center" @click="saveNewEntity">Buat Entitas</button>
          <button class="btn-secondary" @click="showNewModal = false">Batal</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Layers, Plus, Search, Database, Trash2, GitBranch, ArrowRight, Sparkles, Code2, Copy, Columns } from 'lucide-vue-next'
import { useAIStore } from '@/stores/ai'
import type { MetadataEntity, EntityField, EntityRelationship, FieldType } from '@/types/ai'

const aiStore = useAIStore()
const entitySearch = ref('')
const selectedEntityId = ref<string | null>(aiStore.entities[0]?.id ?? null)
const showNewModal = ref(false)
const generatedSQL = ref('')
const copied = ref(false)

const modules = ['purchasing', 'inventory', 'sales', 'accounting', 'production', 'master-data', 'admin']
const fieldTypes: FieldType[] = ['string', 'number', 'boolean', 'date', 'datetime', 'text', 'email', 'phone', 'url', 'currency', 'enum', 'relation']

const newEntityForm = ref({ name: '', label: '', tableName: '', description: '' })

const filteredEntities = computed(() =>
  aiStore.entities.filter(e =>
    e.name.toLowerCase().includes(entitySearch.value.toLowerCase()) ||
    e.label.toLowerCase().includes(entitySearch.value.toLowerCase())
  )
)

const currentEntity = computed<MetadataEntity | null>(() =>
  aiStore.entities.find(e => e.id === selectedEntityId.value) ?? null
)

function openNewEntity() {
  newEntityForm.value = { name: '', label: '', tableName: '', description: '' }
  showNewModal.value = true
}

function saveNewEntity() {
  if (!newEntityForm.value.name) return
  const id = newEntityForm.value.name.toLowerCase()
  aiStore.addEntity({
    id,
    name: newEntityForm.value.name,
    label: newEntityForm.value.label || newEntityForm.value.name,
    tableName: newEntityForm.value.tableName || newEntityForm.value.name.toLowerCase() + 's',
    description: newEntityForm.value.description,
    fields: [],
    relationships: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  })
  selectedEntityId.value = id
  showNewModal.value = false
  generatedSQL.value = ''
}

function deleteEntity() {
  if (!currentEntity.value) return
  aiStore.removeEntity(currentEntity.value.id)
  selectedEntityId.value = aiStore.entities[0]?.id ?? null
}

function addField() {
  if (!currentEntity.value) return
  const field: EntityField = {
    id: Date.now().toString(),
    name: 'new_field',
    label: 'Kolom Baru',
    type: 'string',
    required: false,
  }
  aiStore.addField(currentEntity.value.id, field)
}

function removeField(fieldId: string) {
  if (!currentEntity.value) return
  aiStore.removeField(currentEntity.value.id, fieldId)
}

function addRelationship() {
  if (!currentEntity.value) return
  const rel: EntityRelationship = {
    id: Date.now().toString(),
    type: 'many-to-one' as any,
    fromEntity: currentEntity.value.name,
    toEntity: 'User',
    fieldName: 'user_id',
    description: 'Relasi ke User pembuat data',
  }
  const e = aiStore.entities.find(e => e.id === currentEntity.value!.id)
  if (e) e.relationships.push(rel)
}

function removeRelationship(relId: string) {
  const e = aiStore.entities.find(e => e.id === currentEntity.value!.id)
  if (e) e.relationships = e.relationships.filter(r => r.id !== relId)
}

function generateSQL() {
  const e = currentEntity.value
  if (!e) return
  
  // Filter out system columns that are already hardcoded in the DDL template
  const dynamicFields = e.fields.filter(f => f.name !== 'id' && f.name !== 'created_at' && f.name !== 'updated_at')

  const cols = dynamicFields.map(f => {
    const typeMap: Record<string, string> = {
      string: 'VARCHAR(255)', number: 'NUMERIC(15,4)', boolean: 'BOOLEAN',
      date: 'DATE', datetime: 'TIMESTAMPTZ', text: 'TEXT', email: 'VARCHAR(320)',
      phone: 'VARCHAR(30)', url: 'TEXT', currency: 'NUMERIC(20,2)',
      enum: f.enumValues && f.enumValues.length > 0
        ? `VARCHAR(50) CHECK (${f.name} IN (${f.enumValues.map(v => `'${v}'`).join(', ')}))`
        : 'VARCHAR(50)',
      relation: 'UUID REFERENCES ...(id)',
    }
    const nullable = f.required ? ' NOT NULL' : ''
    
    // Ignore default values that are 'null' string or null value
    const hasDefault = f.defaultValue !== undefined && f.defaultValue !== null && f.defaultValue !== '' && f.defaultValue !== 'null'
    const def = hasDefault ? ` DEFAULT '${f.defaultValue}'` : ''
    
    return `  ${f.name} ${typeMap[f.type] ?? 'TEXT'}${nullable}${def}`
  })
  
  generatedSQL.value = `-- Dibuat secara otomatis oleh Mesin Metadata Enterprise OPS\n-- Entitas: ${e.label}\n\nCREATE TABLE ${e.tableName} (\n  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n${cols.join(',\n')}${cols.length ? ',\n' : ''}  created_at TIMESTAMPTZ DEFAULT NOW(),\n  updated_at TIMESTAMPTZ DEFAULT NOW()\n);\n\n-- Indeks Pencarian\nCREATE INDEX idx_${e.tableName}_created_at ON ${e.tableName}(created_at DESC);`
}

async function copySQL() {
  await navigator.clipboard.writeText(generatedSQL.value)
  copied.value = true
  setTimeout(() => (copied.value = false), 2000)
}
</script>

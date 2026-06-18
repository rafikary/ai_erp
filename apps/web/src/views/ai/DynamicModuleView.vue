<template>
  <div class="space-y-6 animate-fade-in pb-12" v-if="entity">
    <!-- Header -->
    <div class="flex items-center justify-between flex-wrap gap-4">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-xl flex items-center justify-center shadow-glow"
          style="background: linear-gradient(135deg, #8b5cf6, #6366f1)">
          <Database :size="24" class="text-white" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-white">{{ entity.label }}</h1>
          <p class="text-gray-500 text-sm mt-0.5">
            {{ entity.description || 'Modul dinamis hasil rancangan AI' }}
          </p>
        </div>
      </div>
      <div class="flex items-center gap-3">
        <span class="badge badge-info">Dinamis (Metadata-Driven)</span>
        <button @click="openCreateModal" class="btn-primary text-xs py-2 px-4 flex items-center gap-1">
          <Plus :size="14" /> Tambah {{ entity.label }}
        </button>
      </div>
    </div>

    <!-- Data Table Card -->
    <div class="card space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-base font-semibold text-white">Daftar Data {{ entity.label }}</h3>
        <span class="text-xs text-gray-500 font-mono">{{ records.length }} data ditemukan</span>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            <tr class="border-b border-surface-200 text-gray-500 text-xs">
              <th class="pb-3 px-3 font-semibold text-left" v-for="f in tableFields" :key="f.name">
                {{ f.label }}
              </th>
              <th class="pb-3 text-center font-semibold w-24">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-200/50">
            <tr v-for="(rec, index) in records" :key="index" class="table-row-hover">
              <td class="py-3.5 px-3 text-xs" v-for="f in tableFields" :key="f.name">
                <span v-if="f.type === 'currency'" class="font-mono text-emerald-400 font-semibold">
                  Rp {{ Number(rec[f.name] || 0).toLocaleString('id-ID') }}
                </span>
                <span v-else-if="f.type === 'boolean'">
                  <span v-if="rec[f.name]" class="badge badge-success text-[10px]">Ya</span>
                  <span v-else class="badge badge-neutral text-[10px]">Tidak</span>
                </span>
                <span v-else-if="f.type === 'enum'" class="badge badge-info text-[10px] capitalize">
                  {{ rec[f.name] || '—' }}
                </span>
                <span v-else class="text-gray-200">
                  {{ rec[f.name] !== undefined && rec[f.name] !== '' ? rec[f.name] : '—' }}
                </span>
              </td>
              <td class="py-3.5 text-center">
                <button @click="deleteRecord(index)" class="text-xs text-red-400 hover:text-red-300 font-medium">
                  Hapus
                </button>
              </td>
            </tr>
            <tr v-if="records.length === 0">
              <td :colspan="tableFields.length + 1" class="py-12 text-center text-gray-500 text-sm">
                Belum ada data diinput. Klik "Tambah {{ entity.label }}" untuk memulai.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Create Record Modal -->
    <div v-if="showModal" class="fixed inset-0 bg-surface/85 backdrop-blur-sm z-40 flex items-center justify-center p-4 overflow-y-auto" @click.self="showModal = false">
      <div class="bg-surface-50 border border-surface-200 w-full max-w-xl rounded-xl p-6 shadow-2xl animate-fade-in my-8">
        <div class="flex items-center justify-between border-b border-surface-200 pb-4 mb-5">
          <h3 class="text-base font-bold text-white flex items-center gap-2">
            <Plus :size="18" class="text-brand-400" />
            Tambah {{ entity.label }} Baru
          </h3>
          <button @click="showModal = false" class="text-gray-500 hover:text-white">✕</button>
        </div>

        <div v-if="validationError" class="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg mb-4 text-xs flex items-center gap-2">
          <AlertCircle :size="14" /><span>{{ validationError }}</span>
        </div>

        <!-- Dynamic Form Fields -->
        <div class="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
          <div v-for="f in formFields" :key="f.name" class="grid grid-cols-1">
            <label class="block text-xs text-gray-400 mb-1.5 font-semibold">
              {{ f.label }} <span v-if="f.required" class="text-red-400">*</span>
            </label>

            <!-- Enum Select -->
            <select v-if="f.type === 'enum'" v-model="form[f.name]" class="input-field text-sm">
              <option value="">-- Pilih {{ f.label }} --</option>
              <option v-for="opt in getEnumOptions(f)" :key="opt" :value="opt">
                {{ opt }}
              </option>
            </select>

            <!-- Boolean Checkbox -->
            <div v-else-if="f.type === 'boolean'" class="flex items-center gap-2 py-1.5">
              <input type="checkbox" v-model="form[f.name]" class="w-4 h-4 rounded text-brand-500 bg-surface-100 border-surface-300" />
              <span class="text-xs text-gray-300">Aktif / Ya</span>
            </div>

            <!-- Text Area -->
            <textarea v-else-if="f.type === 'text'" v-model="form[f.name]" rows="3" class="input-field text-sm resize-none" :placeholder="'Keterangan ' + f.label"></textarea>

            <!-- Numbers / Currencies -->
            <input v-else-if="f.type === 'number' || f.type === 'currency'" type="number" v-model.number="form[f.name]" class="input-field text-sm font-mono" :placeholder="'0'" />

            <!-- Date -->
            <input v-else-if="f.type === 'date'" type="date" v-model="form[f.name]" class="input-field text-sm" />

            <!-- Datetime -->
            <input v-else-if="f.type === 'datetime'" type="datetime-local" v-model="form[f.name]" class="input-field text-sm" />

            <!-- String Input -->
            <input v-else type="text" v-model="form[f.name]" class="input-field text-sm" :placeholder="'Masukkan ' + f.label" />
          </div>
        </div>

        <div class="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-surface-200">
          <button @click="showModal = false" class="btn-secondary text-sm py-2 px-4">Batal</button>
          <button @click="saveRecord" class="btn-primary text-sm py-2 px-5 flex items-center gap-1">
            <CheckCircle :size="14" /> Simpan Data
          </button>
        </div>
      </div>
    </div>
  </div>

  <div v-else class="card flex flex-col items-center justify-center py-20 text-center text-gray-500">
    <AlertTriangle :size="32" class="text-amber-500 mb-2" />
    <p class="text-sm">Entitas modul tidak ditemukan.</p>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { Database, Plus, CheckCircle, AlertCircle, AlertTriangle } from 'lucide-vue-next'
import { useAIStore } from '@/stores/ai'
import type { MetadataEntity, EntityField } from '@/types/ai'

const route = useRoute()
const aiStore = useAIStore()

const entity = ref<MetadataEntity | null>(null)
const records = ref<any[]>([])
const showModal = ref(false)
const validationError = ref('')
const form = ref<Record<string, any>>({})

// Fields to show in table (excluding ID and system date fields)
const tableFields = computed(() => {
  if (!entity.value) return []
  return entity.value.fields.filter(f => f.name !== 'id' && f.name !== 'created_at' && f.name !== 'updated_at')
})

// Fields to show in form
const formFields = computed(() => {
  if (!entity.value) return []
  return entity.value.fields.filter(f => f.name !== 'id' && f.name !== 'created_at' && f.name !== 'updated_at')
})

function loadEntity() {
  const entityId = String(route.params.entityId)
  const found = aiStore.entities.find(e => e.id === entityId)
  entity.value = found || null
  if (entity.value) {
    loadRecords()
  }
}

function loadRecords() {
  if (!entity.value) return
  const key = `dynamic_records_${entity.value.id}`
  const raw = localStorage.getItem(key)
  if (raw) {
    try {
      records.value = JSON.parse(raw)
    } catch {
      records.value = []
    }
  } else {
    records.value = []
  }
}

function openCreateModal() {
  form.value = {}
  validationError.value = ''
  
  // Set default values if specified in fields
  if (entity.value) {
    entity.value.fields.forEach(f => {
      if (f.defaultValue !== undefined && f.defaultValue !== null && f.defaultValue !== 'null' && f.defaultValue !== '') {
        form.value[f.name] = f.defaultValue
      } else if (f.type === 'boolean') {
        form.value[f.name] = false
      } else {
        form.value[f.name] = ''
      }
    })
  }
  
  showModal.value = true
}

function getEnumOptions(field: EntityField): string[] {
  if (field.enumValues && field.enumValues.length > 0) {
    return field.enumValues
  }
  // Fallback default options for preview if none exist
  if (field.name === 'status') {
    return ['draft', 'pending', 'approved', 'rejected']
  }
  return ['active', 'inactive']
}

function saveRecord() {
  validationError.value = ''
  if (!entity.value) return

  // Validate required fields
  for (const f of formFields.value) {
    if (f.required && (form.value[f.name] === undefined || form.value[f.name] === '')) {
      validationError.value = `Kolom '${f.label}' wajib diisi.`
      return
    }
  }

  // Save new record
  records.value.push({ ...form.value })
  
  const key = `dynamic_records_${entity.value.id}`
  localStorage.setItem(key, JSON.stringify(records.value))
  
  showModal.value = false
}

function deleteRecord(index: number) {
  if (!entity.value) return
  records.value.splice(index, 1)
  const key = `dynamic_records_${entity.value.id}`
  localStorage.setItem(key, JSON.stringify(records.value))
}

// Watch for route param change to load another entity
watch(() => route.params.entityId, () => {
  loadEntity()
})

onMounted(() => {
  // Wait for store initialization
  if (aiStore.entities.length === 0) {
    watch(() => aiStore.entities, () => {
      loadEntity()
    }, { deep: true })
  } else {
    loadEntity()
  }
})
</script>

<style scoped>
.form-label { @apply block text-xs text-gray-400 mb-1.5 font-semibold; }
</style>

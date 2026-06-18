<template>
  <div class="space-y-6">
    <!-- Penjelasan Halaman / Banner Edukasi -->
    <div class="card bg-brand-500/10 border border-brand-500/25 p-5 flex items-start gap-4">
      <div class="w-10 h-10 rounded-lg bg-brand-500/20 flex items-center justify-center shrink-0">
        <Wand2 :size="20" class="text-brand-400" />
      </div>
      <div>
        <h4 class="text-sm font-semibold text-white">Panduan Penggunaan: Studio AI</h4>
        <p class="text-xs text-gray-400 leading-relaxed mt-1">
          Halaman ini digunakan untuk membuat modul ERP baru secara otomatis menggunakan perintah bahasa sehari-hari. 
          AI akan merancang skema database (SQL DDL), membuat tata letak formulir input, mendesain alur persetujuan (workflows), serta membuat visualisasi laporan dan kartu ringkasan dashboard untuk kebutuhan proyek baru Anda.
        </p>
      </div>
    </div>

    <!-- Header -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-xl flex items-center justify-center shadow-glow"
          style="background: linear-gradient(135deg,#6366f1,#8b5cf6)">
          <Wand2 :size="24" class="text-white" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-white">Studio AI</h1>
          <p class="text-gray-500 text-sm mt-0.5">Buat modul ERP baru secara instan menggunakan instruksi bahasa alami</p>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <span class="badge badge-info">Didukung AI</span>
        <span v-if="generation?.status === 'done'" class="badge badge-success">Selesai Dibuat</span>
      </div>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-5 gap-6">
      <!-- Left: Prompt + History -->
      <div class="xl:col-span-2 space-y-4">
        <!-- Prompt input -->
        <div class="card">
          <h3 class="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <Sparkles :size="15" class="text-brand-400" />
            Deskripsi Modul (Prompt)
          </h3>
          <textarea
            v-model="prompt"
            class="input-field resize-none h-32 text-sm font-mono"
            placeholder="Jelaskan modul yang ingin Anda buat...

Contoh:
• Buat modul Manajemen Aset Inventaris Kantor
• Buat alur klaim biaya perjalanan dinas karyawan
• Buat sistem poin loyalitas pelanggan terintegrasi"
            :disabled="isGenerating"
          />
          <div class="flex gap-2 mt-3">
            <button
              class="btn-primary flex-1 justify-center py-2.5"
              :disabled="!prompt.trim() || isGenerating"
              @click="generate"
            >
              <Loader2 v-if="isGenerating" :size="15" class="animate-spin" />
              <Wand2 v-else :size="15" />
              {{ isGenerating ? 'Sedang Membuat...' : 'Buat Modul ERP' }}
            </button>
            <button class="btn-secondary px-3" @click="prompt = ''" :disabled="isGenerating">
              <X :size="15" />
            </button>
          </div>
        </div>

        <!-- Quick templates -->
        <div class="card">
          <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">Template Instan</h3>
          <div class="space-y-1.5">
            <button
              v-for="tpl in templates"
              :key="tpl.label"
              class="w-full text-left px-3 py-2.5 rounded-lg bg-surface-100/50 hover:bg-surface-100 border border-surface-200/50 hover:border-brand-500/30 transition-all group"
              @click="prompt = tpl.prompt"
            >
              <div class="flex items-center gap-2 min-w-0">
                <span class="text-base shrink-0">{{ tpl.emoji }}</span>
                <div class="min-w-0">
                  <p class="text-xs font-medium text-gray-300 group-hover:text-white">{{ tpl.label }}</p>
                  <p class="text-xs text-gray-600 truncate">{{ tpl.prompt }}</p>
                </div>
              </div>
            </button>
          </div>
        </div>

        <!-- Generation history -->
        <div class="card" v-if="aiStore.generations.length">
          <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">Riwayat Pembuatan</h3>
          <div class="space-y-1.5">
            <button
              v-for="g in aiStore.generations.slice(0, 5)"
              :key="g.id"
              class="w-full text-left px-3 py-2 rounded-lg hover:bg-surface-100 transition-all"
              @click="aiStore.setCurrentGeneration(g)"
            >
              <p class="text-xs font-medium text-gray-300 truncate">{{ g.moduleName }}</p>
              <p class="text-xs text-gray-600">{{ g.generatedAt }}</p>
            </button>
          </div>
        </div>
      </div>

      <!-- Right: Output -->
      <div class="xl:col-span-3">
        <!-- Idle state -->
        <div v-if="!generation" class="card flex flex-col items-center justify-center py-24 text-center">
          <div class="w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center mb-4">
            <Wand2 :size="28" class="text-brand-400" />
          </div>
          <h2 class="text-lg font-semibold text-white mb-2">Siap Membuat Modul Baru</h2>
          <p class="text-gray-500 text-sm max-w-sm">Tuliskan kebutuhan bisnis Anda pada kotak prompt di sebelah kiri. AI akan merancang skema database, formulir, alur kerja (workflow), serta dashboard visualnya.</p>
        </div>

        <!-- Generating animation -->
        <div v-else-if="generation.status === 'generating'" class="card">
          <div class="flex items-center gap-3 mb-6">
            <div class="w-8 h-8 rounded-lg bg-gradient-brand flex items-center justify-center shadow-glow-sm">
              <Loader2 :size="16" class="text-white animate-spin" />
            </div>
            <div>
              <p class="text-sm font-semibold text-white">Memproses "{{ generation.moduleName }}"</p>
              <p class="text-xs text-gray-500">Kecerdasan AI sedang memetakan struktur modul bisnis Anda...</p>
            </div>
          </div>
          <div class="space-y-3">
            <GenerationStep v-for="step in genSteps" :key="step.label" :step="step" :active-step="activeStep" />
          </div>
        </div>

        <!-- Result -->
        <div v-else-if="generation.status === 'done'" class="space-y-4">
          <!-- Success banner -->
          <div class="card flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-xl bg-emerald-500/15 flex items-center justify-center">
                <CheckCircle :size="18" class="text-emerald-400" />
              </div>
              <div>
                <p class="text-sm font-semibold text-white">Modul Berhasil Dibuat: {{ generation.moduleName }}</p>
                <p class="text-xs text-gray-500">Selesai pada: {{ generation.generatedAt }}</p>
              </div>
            </div>
            <div class="flex gap-2">
              <button
                class="btn-primary text-xs py-2"
                :disabled="isSaving"
                @click="saveToMetadata"
              >
                <Loader2 v-if="isSaving" :size="13" class="animate-spin" />
                <Layers v-else :size="13" />
                {{ isSaving ? 'Menyimpan...' : 'Simpan ke Metadata' }}
              </button>
              <button class="btn-secondary text-xs py-2">
                <Download :size="13" /> Ekspor Modul
              </button>
            </div>
          </div>

          <!-- Tabs -->
          <div class="card p-0 overflow-hidden">
            <div class="flex border-b border-surface-200">
              <button
                v-for="tab in outputTabs"
                :key="tab.key"
                :class="[
                  'flex items-center gap-2 px-4 py-3 text-xs font-medium transition-all border-b-2',
                  activeTab === tab.key
                    ? 'text-brand-400 border-brand-500 bg-brand-500/5'
                    : 'text-gray-500 border-transparent hover:text-gray-300 hover:bg-surface-100'
                ]"
                @click="activeTab = tab.key"
              >
                <component :is="tab.icon" :size="13" />
                {{ tab.label }}
              </button>
            </div>

            <div class="p-5">
              <!-- Schema Tab -->
              <div v-if="activeTab === 'schema'">
                <div v-for="entity in generation.schema?.entities" :key="entity.name" class="mb-5">
                  <div class="flex items-center gap-2 mb-3">
                    <Database :size="14" class="text-brand-400" />
                    <span class="text-sm font-semibold text-white">{{ entity.name }}</span>
                    <span class="badge badge-neutral">{{ entity.tableName }}</span>
                  </div>
                  <div class="overflow-x-auto rounded-lg border border-surface-200">
                    <table class="w-full text-xs">
                      <thead class="bg-surface-100">
                        <tr>
                          <th class="text-left px-3 py-2 text-gray-500">Nama Kolom (Field)</th>
                          <th class="text-left px-3 py-2 text-gray-500">Tipe Data</th>
                          <th class="text-left px-3 py-2 text-gray-500">Wajib</th>
                          <th class="text-left px-3 py-2 text-gray-500">Nilai Default</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="f in entity.fields" :key="f.id" class="border-t border-surface-200 table-row-hover">
                          <td class="px-3 py-2 font-mono text-brand-300">{{ f.name }}</td>
                          <td class="px-3 py-2 text-amber-400">{{ f.type }}</td>
                          <td class="px-3 py-2">
                            <CheckCircle v-if="f.required" :size="12" class="text-emerald-400" />
                            <span v-else class="text-gray-600">—</span>
                          </td>
                          <td class="px-3 py-2 text-gray-500 font-mono">{{ f.defaultValue ?? '—' }}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div class="mt-3 bg-surface-100 rounded-lg p-3">
                    <p class="text-xs font-mono text-emerald-300 whitespace-pre-wrap">{{ entity.sql }}</p>
                  </div>
                </div>
              </div>

              <!-- Forms Tab -->
              <div v-if="activeTab === 'forms'">
                <div v-for="form in generation.forms" :key="form.entityName" class="mb-5">
                  <p class="text-sm font-semibold text-white mb-3">{{ form.formTitle }}</p>
                  <div v-for="section in form.sections" :key="section.title" class="mb-4">
                    <p class="text-xs text-gray-500 uppercase tracking-wider mb-2">{{ section.title }}</p>
                    <div class="grid grid-cols-2 gap-3">
                      <div
                        v-for="f in section.fields" :key="f.field.id"
                        :class="['bg-surface-100 border border-surface-200 rounded-lg p-3', f.colSpan === 2 ? 'col-span-2' : '']"
                      >
                        <p class="text-xs text-gray-400 mb-1">{{ f.field.label }}</p>
                        <div class="h-8 bg-surface-200 rounded border border-surface-300 flex items-center px-2">
                          <span class="text-xs text-gray-600">{{ f.field.type }}</span>
                          <span v-if="f.field.required" class="ml-auto text-red-400 text-xs">* Wajib</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Workflow Tab -->
              <div v-if="activeTab === 'workflow'">
                <p class="text-sm font-semibold text-white mb-4">{{ generation.workflow?.name }}</p>
                <div class="relative">
                  <div class="absolute left-5 top-6 bottom-6 w-px bg-surface-300" />
                  <div
                    v-for="(step, i) in generation.workflow?.steps"
                    :key="step.id"
                    class="relative flex gap-4 mb-4"
                  >
                    <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 z-10"
                      :class="workflowStepColor(step.type)">
                      <component :is="workflowStepIcon(step.type)" :size="16" class="text-white" />
                    </div>
                    <div class="flex-1 bg-surface-100 border border-surface-200 rounded-xl p-3">
                      <div class="flex items-center gap-2">
                        <p class="text-sm font-medium text-white">{{ step.name }}</p>
                        <span class="badge badge-neutral capitalize">{{ step.type }}</span>
                      </div>
                      <p class="text-xs text-gray-500 mt-1">
                        {{ JSON.stringify(step.config) }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Reports Tab -->
              <div v-if="activeTab === 'reports'">
                <div v-for="report in generation.reports" :key="report.name" class="mb-4 bg-surface-100 border border-surface-200 rounded-xl p-4">
                  <div class="flex items-center justify-between mb-2">
                    <p class="text-sm font-semibold text-white">{{ report.name }}</p>
                    <span class="badge badge-info capitalize">{{ report.chartType }}</span>
                  </div>
                  <p class="text-xs text-gray-500 mb-3">{{ report.description }}</p>
                  <div class="bg-surface-200 rounded-lg p-2.5">
                    <p class="text-xs font-mono text-emerald-300">{{ report.query }}</p>
                  </div>
                </div>
              </div>

              <!-- Dashboard Tab -->
              <div v-if="activeTab === 'dashboard'">
                <div class="grid grid-cols-2 gap-3">
                  <div
                    v-for="card in generation.dashboardCards" :key="card.title"
                    class="stat-card"
                  >
                    <p class="text-xs text-gray-500">{{ card.title }}</p>
                    <p class="text-xl font-bold text-white mt-1">—</p>
                    <p class="text-xs text-gray-600 mt-2 font-mono truncate">{{ card.query }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  Wand2, Sparkles, Loader2, X, CheckCircle, Database,
  Download, Layers, GitBranch, FileText, BarChart3, LayoutDashboard,
  FormInput, CheckSquare, Bell, ArrowRight
} from 'lucide-vue-next'
import { useAIStore } from '@/stores/ai'
import type { AIGeneration, GenerationTab } from '@/types/ai'
import GenerationStep from '@/components/ai/GenerationStep.vue'

const aiStore = useAIStore()
const router = useRouter()
const prompt = ref('')
const isGenerating = ref(false)
const isSaving = ref(false)
const activeTab = ref<GenerationTab>('schema')
const activeStep = ref(0)
const generation = computed(() => aiStore.currentGeneration)

async function saveToMetadata() {
  if (!generation.value || isSaving.value) return
  isSaving.value = true
  try {
    await aiStore.saveGenerationToMetadata(generation.value)
    const entityId = generation.value.schema?.entities[0]?.name.toLowerCase().replace(/ /g, '_')
    alert('Modul berhasil di-generate secara instan! Mengalihkan ke halaman modul operasional baru...')
    if (entityId) {
      router.push(`/dynamic/${entityId}`)
    } else {
      router.push('/metadata')
    }
  } catch (err) {
    alert('Gagal menyimpan ke Metadata: ' + err)
  } finally {
    isSaving.value = false
  }
}

const outputTabs = [
  { key: 'schema' as GenerationTab,    label: 'Skema SQL',    icon: Database },
  { key: 'forms' as GenerationTab,     label: 'Formulir',     icon: FormInput },
  { key: 'workflow' as GenerationTab,  label: 'Alur Kerja',   icon: GitBranch },
  { key: 'reports' as GenerationTab,   label: 'Laporan',      icon: BarChart3 },
  { key: 'dashboard' as GenerationTab, label: 'Dashboard',    icon: LayoutDashboard },
]

const genSteps = [
  { label: 'Menganalisis prompt instruksi',     icon: 'Brain',          index: 0 },
  { label: 'Merancang skema database SQL DDL',  icon: 'Database',       index: 1 },
  { label: 'Mendefinisikan kolom & formulir',   icon: 'FormInput',      index: 2 },
  { label: 'Membangun logika alur persetujuan', icon: 'GitBranch',      index: 3 },
  { label: 'Menulis query laporan agregasi',    icon: 'BarChart3',      index: 4 },
  { label: 'Merancang metrik kartu dashboard',  icon: 'LayoutDashboard',index: 5 },
]

const templates = [
  { emoji: '🏭', label: 'Manajemen Aset',   prompt: 'Buat modul Manajemen Aset dengan pelacakan depresiasi harga dan jadwal perawatan berkala' },
  { emoji: '💼', label: 'Klaim Pengeluaran', prompt: 'Buat alur Klaim Biaya Perjalanan Dinas karyawan dengan unggah kuitansi dan persetujuan multi-level' },
  { emoji: '🎯', label: 'Poin Loyalitas',    prompt: 'Buat sistem Poin Loyalitas Pelanggan dengan pengaturan tingkatan level member dan penukaran poin' },
  { emoji: '📋', label: 'Pelacakan Proyek',  prompt: 'Buat modul Pelacakan Proyek dengan detail tugas, pencapaian milestone, dan pemantauan anggaran' },
  { emoji: '🏗️', label: 'Kelola Kontraktor',  prompt: 'Buat sistem Kelola Kontraktor luar lengkap dengan histori performa rating kerja' },
]

function workflowStepColor(type: string): string {
  const map: Record<string, string> = {
    form: 'bg-brand-600', approval: 'bg-amber-600', notification: 'bg-blue-600',
    condition: 'bg-violet-600', action: 'bg-emerald-600',
  }
  return map[type] ?? 'bg-gray-600'
}

function workflowStepIcon(type: string) {
  const map: Record<string, unknown> = {
    form: Layers, approval: CheckSquare, notification: Bell,
    condition: GitBranch, action: ArrowRight,
  }
  return map[type] ?? ArrowRight
}

async function generate() {
  if (!prompt.value.trim() || isGenerating.value) return
  isGenerating.value = true
  activeStep.value = 0
  activeTab.value = 'schema'

  const stepTimer = setInterval(() => {
    if (activeStep.value < genSteps.length - 1) {
      activeStep.value++
    }
  }, 1000)

  try {
    await aiStore.generateModule(prompt.value.trim())
  } catch (err) {
    console.error(err)
  } finally {
    clearInterval(stepTimer)
    isGenerating.value = false
    activeStep.value = genSteps.length - 1
  }
}
</script>

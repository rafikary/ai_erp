<template>
  <div class="space-y-6">
    <!-- Penjelasan Halaman / Banner Edukasi -->
    <div class="card bg-brand-500/10 border border-brand-500/25 p-5 flex items-start gap-4">
      <div class="w-10 h-10 rounded-lg bg-brand-500/20 flex items-center justify-center shrink-0">
        <BookMarked :size="20" class="text-brand-400" />
      </div>
      <div>
        <h4 class="text-sm font-semibold text-white">Panduan Penggunaan: Pusat Pengetahuan (RAG)</h4>
        <p class="text-xs text-gray-400 leading-relaxed mt-1">
          Halaman ini digunakan untuk mengunggah dokumen referensi operasional perusahaan (seperti PDF, DOCX, XLSX, atau TXT berisi SOP, kebijakan, katalog, atau instruksi kerja). 
          AI akan membaca dokumen ini, memecahnya menjadi potongan data (chunks), menyimpan indeks pencarian vektor (RAG), dan menggunakannya secara langsung sebagai basis jawaban saat Anda mengajukan pertanyaan di Asisten AI.
        </p>
      </div>
    </div>

    <!-- Header -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-xl flex items-center justify-center shadow-glow-sm"
          style="background: linear-gradient(135deg,#0ea5e9,#6366f1)">
          <BookMarked :size="24" class="text-white" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-white">Pusat Pengetahuan</h1>
          <p class="text-gray-500 text-sm mt-0.5">Unggah dokumen perusahaan — AI membaca dan mengambil informasi via RAG</p>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <span class="badge badge-info">RAG Aktif</span>
        <span class="badge badge-success">{{ readyCount }} dokumen siap</span>
      </div>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-5 gap-6">
      <!-- Left: Upload + Doc list -->
      <div class="xl:col-span-2 space-y-4">
        <!-- Drop zone -->
        <div
          :class="[
            'card border-2 border-dashed transition-all duration-200 cursor-pointer',
            isDragging ? 'border-brand-500 bg-brand-500/5' : 'border-surface-300 hover:border-brand-500/50'
          ]"
          @dragover.prevent="isDragging = true"
          @dragleave="isDragging = false"
          @drop.prevent="handleDrop"
          @click="fileInputRef?.click()"
        >
          <div class="flex flex-col items-center py-6 text-center">
            <div class="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center mb-3">
              <Upload :size="22" class="text-brand-400" />
            </div>
            <p class="text-sm font-medium text-gray-300">Tarik file ke sini atau klik untuk memilih</p>
            <p class="text-xs text-gray-600 mt-1">PDF, DOCX, XLSX — Maksimal 20MB per file</p>
            <div class="flex gap-2 mt-3">
              <span class="badge badge-neutral">PDF</span>
              <span class="badge badge-neutral">DOCX</span>
              <span class="badge badge-neutral">XLSX</span>
            </div>
          </div>
          <input ref="fileInputRef" type="file" class="hidden" multiple accept=".pdf,.docx,.xlsx,.txt" @change="handleFileSelect" />
        </div>

        <!-- Stats -->
        <div class="grid grid-cols-3 gap-3">
          <div class="card text-center py-3 px-2">
            <p class="text-xl font-bold text-white">{{ aiStore.kbDocuments.length }}</p>
            <p class="text-xs text-gray-500 mt-0.5">Total Dokumen</p>
          </div>
          <div class="card text-center py-3 px-2">
            <p class="text-xl font-bold text-emerald-400">{{ readyCount }}</p>
            <p class="text-xs text-gray-500 mt-0.5">Dokumen Siap</p>
          </div>
          <div class="card text-center py-3 px-2">
            <p class="text-xl font-bold text-brand-400">{{ totalChunks }}</p>
            <p class="text-xs text-gray-500 mt-0.5">Total Paragraf</p>
          </div>
        </div>

        <!-- Document list -->
        <div class="card p-0 overflow-hidden">
          <div class="px-4 py-3 border-b border-surface-200 flex items-center justify-between">
            <h3 class="text-sm font-semibold text-white">Daftar Dokumen</h3>
            <div class="relative">
              <Search :size="13" class="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500" />
              <input v-model="docSearch" class="input-field text-xs py-1.5 pl-7 w-36" placeholder="Cari..." />
            </div>
          </div>
          <div class="divide-y divide-surface-200">
            <div
              v-for="doc in filteredDocs"
              :key="doc.id"
              :class="[
                'flex items-center gap-3 px-4 py-3 cursor-pointer transition-all',
                selectedDoc?.id === doc.id ? 'bg-brand-500/10 border-l-2 border-brand-500' : 'hover:bg-surface-100'
              ]"
              @click="selectedDoc = doc"
            >
              <!-- File icon -->
              <div class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                :class="docTypeStyle(doc.type).bg">
                <component :is="docTypeStyle(doc.type).icon" :size="16" :class="docTypeStyle(doc.type).color" />
              </div>
              <!-- Info -->
              <div class="flex-1 min-w-0">
                <p class="text-xs font-medium text-gray-200 truncate">{{ doc.filename }}</p>
                <div class="flex items-center gap-2 mt-0.5">
                  <span class="text-xs text-gray-600">{{ doc.sizeMb }}MB</span>
                  <span v-if="doc.chunkCount" class="text-xs text-gray-600">· {{ doc.chunkCount }} chunks</span>
                </div>
              </div>
              <!-- Status -->
              <div class="shrink-0">
                <div v-if="doc.status === 'ready'" class="w-2 h-2 bg-emerald-400 rounded-full" />
                <Loader2 v-else-if="doc.status === 'processing'" :size="12" class="text-amber-400 animate-spin" />
                <div v-else-if="doc.status === 'error'" class="w-2 h-2 bg-red-400 rounded-full" />
              </div>
            </div>

            <div v-if="!filteredDocs.length" class="px-4 py-8 text-center text-xs text-gray-600">
              Tidak ada dokumen ditemukan
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Query + Doc detail -->
      <div class="xl:col-span-3 space-y-4">
        <!-- RAG Query Interface -->
        <div class="card">
          <div class="flex items-center gap-2 mb-4">
            <MessagesSquare :size="16" class="text-brand-400" />
            <h3 class="text-sm font-semibold text-white">Tanya Dokumen Anda</h3>
            <span class="ml-auto text-xs text-gray-600">Pencarian berbasis AI</span>
          </div>

          <div class="flex gap-2 mb-4">
            <input
              v-model="queryText"
              class="input-field flex-1 text-sm"
              placeholder="Tanyakan apa saja tentang isi dokumen... Contoh: 'Berapa batas nominal persetujuan direktur?'"
              @keydown.enter="queryKnowledge"
            />
            <button class="btn-primary px-4 shrink-0" @click="queryKnowledge" :disabled="isQuerying || !queryText.trim()">
              <Loader2 v-if="isQuerying" :size="15" class="animate-spin" />
              <Search v-else :size="15" />
            </button>
          </div>

          <!-- Quick queries -->
          <div class="flex flex-wrap gap-2 mb-4">
            <button
              v-for="q in quickQueries"
              :key="q"
              class="text-xs px-3 py-1.5 bg-surface-100 hover:bg-surface-200 border border-surface-300 hover:border-brand-500/30 text-gray-400 hover:text-white rounded-lg transition-all"
              @click="queryText = q"
            >
              {{ q }}
            </button>
          </div>

          <!-- Answer -->
          <transition name="fade">
            <div v-if="queryResult" class="space-y-4">
              <!-- Answer box -->
              <div class="bg-brand-500/5 border border-brand-500/20 rounded-xl p-4">
                <div class="flex items-center gap-2 mb-2">
                  <div class="w-6 h-6 rounded-lg bg-gradient-brand flex items-center justify-center">
                    <Bot :size="13" class="text-white" />
                  </div>
                  <span class="text-xs font-medium text-brand-300">Jawaban AI</span>
                  <span class="ml-auto text-xs text-gray-600">{{ queryResult.tokensUsed }} token digunakan</span>
                </div>
                <p class="text-sm text-gray-200 leading-relaxed">{{ queryResult.answer }}</p>
              </div>

              <!-- Sources -->
              <div>
                <p class="text-xs text-gray-500 uppercase tracking-widest mb-2">Rujukan Sumber</p>
                <div class="space-y-2">
                  <div
                    v-for="src in queryResult.sources"
                    :key="src.documentId"
                    class="bg-surface-100 border border-surface-200 rounded-lg p-3"
                  >
                    <div class="flex items-center justify-between mb-1.5">
                      <span class="text-xs font-medium text-gray-300">{{ src.filename }}</span>
                      <div class="flex items-center gap-2">
                        <span v-if="src.page" class="text-xs text-gray-600">hal.{{ src.page }}</span>
                        <span class="badge badge-success">{{ Math.round(src.score * 100) }}% kecocokan</span>
                      </div>
                    </div>
                    <p class="text-xs text-gray-500 italic leading-relaxed">"{{ src.excerpt }}"</p>
                  </div>
                </div>
              </div>
            </div>
          </transition>

          <!-- Idle hint -->
          <div v-if="!queryResult && !isQuerying" class="text-center py-8 text-gray-700">
            <MessagesSquare :size="28" class="mx-auto mb-2 opacity-30" />
            <p class="text-xs">Ajukan pertanyaan untuk mencari jawaban dari dokumen perusahaan yang telah diunggah</p>
          </div>
        </div>

        <!-- Document detail -->
        <div v-if="selectedDoc" class="card">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-sm font-semibold text-white">Detail Dokumen</h3>
            <button class="btn-ghost p-1.5" @click="deleteDoc(selectedDoc!.id)">
              <Trash2 :size="13" class="text-red-400" />
            </button>
          </div>
          <div class="grid grid-cols-2 gap-3 text-xs">
            <div class="bg-surface-100 rounded-lg p-3">
              <p class="text-gray-500">Nama File</p>
              <p class="text-gray-200 font-medium mt-0.5 truncate">{{ selectedDoc.filename }}</p>
            </div>
            <div class="bg-surface-100 rounded-lg p-3">
              <p class="text-gray-500">Status Proses</p>
              <p class="font-medium mt-0.5 capitalize"
                :class="selectedDoc.status === 'ready' ? 'text-emerald-400' : 'text-amber-400'">
                {{ selectedDoc.status === 'ready' ? 'Siap' : selectedDoc.status }}
              </p>
            </div>
            <div class="bg-surface-100 rounded-lg p-3">
              <p class="text-gray-500">Ukuran File</p>
              <p class="text-gray-200 font-medium mt-0.5">{{ selectedDoc.sizeMb }} MB</p>
            </div>
            <div class="bg-surface-100 rounded-lg p-3">
              <p class="text-gray-500">Jumlah Paragraf</p>
              <p class="text-gray-200 font-medium mt-0.5">{{ selectedDoc.chunkCount ?? '—' }}</p>
            </div>
            <div class="bg-surface-100 rounded-lg p-3 col-span-2">
              <p class="text-gray-500">Deskripsi</p>
              <p class="text-gray-200 font-medium mt-0.5">{{ selectedDoc.description ?? '—' }}</p>
            </div>
            <div class="bg-surface-100 rounded-lg p-3 col-span-2">
              <p class="text-gray-500 mb-1.5">Tag / Label</p>
              <div class="flex gap-1.5 flex-wrap">
                <span v-for="tag in selectedDoc.tags" :key="tag" class="badge badge-info">{{ tag }}</span>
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
import { BookMarked, Upload, Search, MessagesSquare, Bot, Trash2, Loader2, FileText, FileSpreadsheet, File } from 'lucide-vue-next'
import { useAIStore } from '@/stores/ai'
import type { KBDocument, KBQueryResult, KBDocumentType } from '@/types/ai'
import apiClient from '@/services/api'

const aiStore = useAIStore()

const isDragging = ref(false)
const fileInputRef = ref<HTMLInputElement | null>(null)
const docSearch = ref('')
const selectedDoc = ref<KBDocument | null>(null)
const queryText = ref('')
const queryResult = ref<KBQueryResult | null>(null)
const isQuerying = ref(false)

const readyCount = computed(() => aiStore.kbDocuments.filter(d => d.status === 'ready').length)
const totalChunks = computed(() => aiStore.kbDocuments.reduce((s, d) => s + (d.chunkCount ?? 0), 0))
const filteredDocs = computed(() =>
  aiStore.kbDocuments.filter(d => d.filename.toLowerCase().includes(docSearch.value.toLowerCase()))
)

const quickQueries = [
  'Berapa batas nominal persetujuan pengadaan barang?',
  'Apa saja syarat kualifikasi vendor baru?',
  'Bagaimana prosedur pengembalian barang rusak?',
  'Berapa lama tempo pembayaran invoice pembelian?',
]

function docTypeStyle(type: KBDocumentType) {
  const map = {
    pdf:  { bg: 'bg-red-500/15',   color: 'text-red-400',   icon: FileText },
    docx: { bg: 'bg-blue-500/15',  color: 'text-blue-400',  icon: File },
    xlsx: { bg: 'bg-emerald-500/15', color: 'text-emerald-400', icon: FileSpreadsheet },
    txt:  { bg: 'bg-gray-500/15',  color: 'text-gray-400',  icon: FileText },
  }
  return map[type] ?? map.txt
}

function handleDrop(e: DragEvent) {
  isDragging.value = false
  const files = Array.from(e.dataTransfer?.files ?? [])
  processFiles(files)
}

function handleFileSelect(e: Event) {
  const files = Array.from((e.target as HTMLInputElement).files ?? [])
  processFiles(files)
}

function processFiles(files: File[]) {
  for (const file of files) {
    const ext = file.name.split('.').pop()?.toLowerCase() as KBDocumentType
    if (!['pdf', 'docx', 'xlsx', 'txt'].includes(ext)) continue
    aiStore.uploadKBDocument(file)
  }
}

function deleteDoc(id: string) {
  aiStore.removeKBDocument(id)
  if (selectedDoc.value?.id === id) selectedDoc.value = null
}

async function queryKnowledge() {
  if (!queryText.value.trim() || isQuerying.value) return
  isQuerying.value = true
  queryResult.value = null
  try {
    const response = await apiClient.post('/knowledge/query', {
      query: queryText.value.trim(),
      top_k: 3,
    })
    const data = response.data
    queryResult.value = {
      answer: data.answer,
      sources: data.sources.map((s: any) => ({
        documentId: s.documentId || s.document_id,
        filename: s.filename,
        excerpt: s.excerpt,
        score: s.score,
        page: s.page
      })),
      tokensUsed: data.tokens_used
    }
  } catch (error: any) {
    console.error('Error querying knowledge base:', error)
    queryResult.value = {
      answer: `Error: ${error.response?.data?.detail || error.message || 'Gagal mencari jawaban dari dokumen.'}`,
      sources: [],
      tokensUsed: 0
    }
  } finally {
    isQuerying.value = false
  }
}
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>

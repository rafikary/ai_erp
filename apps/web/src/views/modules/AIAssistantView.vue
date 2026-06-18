<template>
  <div class="space-y-5">
    <!-- Penjelasan Halaman / Banner Edukasi -->
    <div class="card bg-brand-500/10 border border-brand-500/25 p-5 flex items-start gap-4">
      <div class="w-10 h-10 rounded-lg bg-brand-500/20 flex items-center justify-center shrink-0">
        <Bot :size="20" class="text-brand-400" />
      </div>
      <div>
        <h4 class="text-sm font-semibold text-white">Panduan Penggunaan: Asisten AI</h4>
        <p class="text-xs text-gray-400 leading-relaxed mt-1">
          Halaman ini digunakan sebagai asisten interaktif berbasis AI yang memahami konteks penuh sistem ERP Anda. 
          Asisten AI dapat menjawab pertanyaan operasional, membuat rancangan query data (SQL), memvalidasi aturan bisnis secara langsung, dan merujuk pada dokumen SOP/kebijakan yang diunggah di Pusat Pengetahuan.
        </p>
      </div>
    </div>

    <!-- Header -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-xl flex items-center justify-center shadow-glow"
          style="background: linear-gradient(135deg,#6366f1,#06b6d4)">
          <Bot :size="24" class="text-white" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-white">Asisten AI</h1>
          <p class="text-gray-500 text-sm mt-0.5">Kecerdasan ERP sadar konteks — memahami data, metadata, aturan, dan SOP Anda</p>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <span class="badge badge-success flex items-center gap-1.5">
          <span class="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse-slow" />AI Aktif
        </span>
        <button class="btn-ghost text-xs" @click="clearChat">
          <RotateCcw :size="13" /> Bersihkan Chat
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-4 gap-5" style="height: calc(100vh - 270px)">
      <!-- Chat area -->
      <div class="xl:col-span-3 card flex flex-col min-h-0">
        <!-- Messages -->
        <div class="flex-1 overflow-y-auto space-y-4 mb-4 pr-1" ref="chatContainer">
          <!-- Welcome -->
          <div class="flex gap-3">
            <div class="w-9 h-9 rounded-xl bg-gradient-brand flex items-center justify-center shrink-0 shadow-glow-sm">
              <Bot :size="18" class="text-white" />
            </div>
            <div class="flex-1 max-w-2xl">
              <div class="bg-surface-100 border border-surface-200 rounded-xl rounded-tl-none p-4">
                <p class="text-sm text-gray-200 font-medium mb-2">Selamat datang di Asisten AI ERP 🚀</p>
                <p class="text-sm text-gray-400 mb-3">Saya memahami seluruh struktur ERP Anda — termasuk definisi metadata (tabel), aturan bisnis aktif, dan dokumen panduan internal (SOP). Silakan tanyakan hal-hal seperti:</p>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div v-for="ex in welcomeExamples" :key="ex" class="flex items-start gap-2 text-xs text-gray-500">
                    <Sparkles :size="11" class="text-brand-400 shrink-0 mt-0.5" />
                    <span>{{ ex }}</span>
                  </div>
                </div>
              </div>
              <p class="text-xs text-gray-600 mt-1">Asisten AI · Baru saja</p>
            </div>
          </div>

          <!-- Messages -->
          <div v-for="msg in aiStore.chatMessages" :key="msg.id">
            <!-- User -->
            <div v-if="msg.role === 'user'" class="flex gap-3 justify-end">
              <div class="max-w-xl">
                <div class="bg-brand-600/25 border border-brand-500/30 rounded-xl rounded-tr-none p-4">
                  <p class="text-sm text-gray-200">{{ msg.content }}</p>
                </div>
                <p class="text-xs text-gray-600 mt-1 text-right">Anda · {{ msg.time }}</p>
              </div>
              <div class="w-9 h-9 rounded-xl bg-surface-200 flex items-center justify-center shrink-0 text-sm font-bold text-gray-300">
                {{ auth.user?.name?.charAt(0) ?? 'U' }}
              </div>
            </div>

            <!-- AI -->
            <div v-else class="flex gap-3">
              <div class="w-9 h-9 rounded-xl bg-gradient-brand flex items-center justify-center shrink-0 shadow-glow-sm">
                <Bot :size="18" class="text-white" />
              </div>
              <div class="flex-1 max-w-2xl">
                <div class="bg-surface-100 border border-surface-200 rounded-xl rounded-tl-none p-4">
                  <p class="text-sm text-gray-200 whitespace-pre-line leading-relaxed">{{ msg.content }}</p>

                  <!-- Metadata tags -->
                  <div v-if="msg.metadata" class="mt-3 pt-3 border-t border-surface-200 flex flex-wrap gap-2">
                    <span v-if="msg.metadata.entitiesUsed?.length" class="text-xs text-gray-600 flex items-center gap-1">
                      <Database :size="10" class="text-brand-400" />
                      Entitas: {{ msg.metadata.entitiesUsed.join(', ') }}
                    </span>
                    <span v-if="msg.metadata.rulesTriggered?.length" class="text-xs text-amber-500 flex items-center gap-1">
                      <GitBranch :size="10" />
                      Aturan Bisnis: {{ msg.metadata.rulesTriggered.join(', ') }}
                    </span>
                    <span v-if="msg.metadata.documentsReferenced?.length" class="text-xs text-emerald-500 flex items-center gap-1">
                      <BookMarked :size="10" />
                      Dokumen SOP: {{ msg.metadata.documentsReferenced.join(', ') }}
                    </span>
                    <span v-if="msg.metadata.sqlGenerated" class="cursor-pointer text-xs text-violet-400 flex items-center gap-1" @click="showingSQL = msg.id">
                      <Code2 :size="10" /> Lihat Query SQL
                    </span>
                    <span v-if="msg.metadata.executionMs" class="ml-auto text-xs text-gray-600">
                      {{ msg.metadata.executionMs }}ms
                    </span>
                  </div>

                  <!-- SQL modal inline -->
                  <div v-if="showingSQL === msg.id && msg.metadata?.sqlGenerated" class="mt-3 bg-surface-200 rounded-lg p-3">
                    <div class="flex items-center justify-between mb-2">
                      <span class="text-xs text-gray-500">Query SQL Hasil Pembuatan (Mode Aman/Read-Only)</span>
                      <button class="text-xs text-gray-600 hover:text-white" @click="showingSQL = null">✕</button>
                    </div>
                    <pre class="text-xs font-mono text-emerald-300 whitespace-pre-wrap">{{ msg.metadata.sqlGenerated }}</pre>
                  </div>
                </div>
                <p class="text-xs text-gray-600 mt-1">Asisten AI · {{ msg.time }}</p>
              </div>
            </div>
          </div>

          <!-- Typing indicator -->
          <div v-if="isTyping" class="flex gap-3">
            <div class="w-9 h-9 rounded-xl bg-gradient-brand flex items-center justify-center shrink-0 shadow-glow-sm">
              <Bot :size="18" class="text-white" />
            </div>
            <div class="bg-surface-100 border border-surface-200 rounded-xl rounded-tl-none px-4 py-3 flex items-center gap-1.5">
              <div v-for="i in 3" :key="i" class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"
                :style="`animation-delay:${(i-1)*150}ms`" />
            </div>
          </div>
        </div>

        <!-- Input area -->
        <div class="flex gap-2 pt-4 border-t border-surface-200">
          <div class="flex-1 relative">
            <input
              v-model="inputText"
              class="input-field w-full pr-10 text-sm"
              :placeholder="contextPlaceholder"
              @keydown.enter.prevent="sendMessage"
            />
            <div v-if="aiContext.safeSQLMode" class="absolute right-3 top-1/2 -translate-y-1/2">
              <Shield :size="13" class="text-emerald-500" title="Mode SQL Aman Aktif" />
            </div>
          </div>
          <button
            class="btn-primary px-4 shrink-0"
            @click="sendMessage"
            :disabled="!inputText.trim() || isTyping"
          >
            <Send :size="15" />
          </button>
        </div>
      </div>

      <!-- Right: Context panel -->
      <div class="space-y-3 overflow-y-auto">
        <!-- Context config -->
        <div class="card">
          <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">Filter Konteks</h3>
          <div class="space-y-3">
            <!-- Active module -->
            <div>
              <label class="block text-xs text-gray-500 mb-1">Modul Terkait</label>
              <select
                v-model="aiContext.activeModule"
                class="input-field text-xs py-1.5"
                @change="aiStore.updateContext({ activeModule: aiContext.activeModule })"
              >
                <option value="">Semua Modul</option>
                <option v-for="m in erpModules" :key="m" :value="m" class="capitalize">{{ m }}</option>
              </select>
            </div>

            <!-- Toggles -->
            <div class="space-y-2">
              <label class="flex items-center justify-between cursor-pointer">
                <div class="flex items-center gap-2 text-xs text-gray-400">
                  <GitBranch :size="12" class="text-amber-400" />
                  Kirim Aturan Bisnis
                </div>
                <div
                  class="w-9 h-5 rounded-full flex items-center transition-all cursor-pointer"
                  :class="aiContext.includeRules ? 'bg-brand-500 justify-end' : 'bg-surface-300 justify-start'"
                  @click="aiStore.updateContext({ includeRules: !aiContext.includeRules })"
                >
                  <div class="w-3.5 h-3.5 bg-white rounded-full mx-0.5 shadow-sm" />
                </div>
              </label>
              <label class="flex items-center justify-between cursor-pointer">
                <div class="flex items-center gap-2 text-xs text-gray-400">
                  <BookMarked :size="12" class="text-emerald-400" />
                  Gunakan Pusat Pengetahuan
                </div>
                <div
                  class="w-9 h-5 rounded-full flex items-center transition-all cursor-pointer"
                  :class="aiContext.includeKnowledge ? 'bg-brand-500 justify-end' : 'bg-surface-300 justify-start'"
                  @click="aiStore.updateContext({ includeKnowledge: !aiContext.includeKnowledge })"
                >
                  <div class="w-3.5 h-3.5 bg-white rounded-full mx-0.5 shadow-sm" />
                </div>
              </label>
              <label class="flex items-center justify-between cursor-pointer">
                <div class="flex items-center gap-2 text-xs text-gray-400">
                  <Shield :size="12" class="text-violet-400" />
                  Mode SQL Aman (Read-Only)
                </div>
                <div
                  class="w-9 h-5 rounded-full flex items-center transition-all cursor-pointer"
                  :class="aiContext.safeSQLMode ? 'bg-brand-500 justify-end' : 'bg-surface-300 justify-start'"
                  @click="aiStore.updateContext({ safeSQLMode: !aiContext.safeSQLMode })"
                >
                  <div class="w-3.5 h-3.5 bg-white rounded-full mx-0.5 shadow-sm" />
                </div>
              </label>
            </div>
          </div>
        </div>

        <!-- Active context summary -->
        <div class="card">
          <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">Informasi Konteks Aktif</h3>
          <div class="space-y-2 text-xs">
            <div class="flex items-center justify-between">
              <span class="text-gray-500">Total entitas termuat</span>
              <span class="text-brand-400 font-medium">{{ aiStore.entities.length }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-gray-500">Aturan bisnis aktif</span>
              <span class="text-amber-400 font-medium">{{ activeRuleCount }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-gray-500">Dokumen SOP siap</span>
              <span class="text-emerald-400 font-medium">{{ kbReadyCount }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-gray-500">Model Sistem</span>
              <span class="text-gray-300">EOS-AI v1</span>
            </div>
          </div>
        </div>

        <!-- Suggested queries -->
        <div class="card">
          <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">Saran Pertanyaan</h3>
          <div class="space-y-1.5">
            <button
              v-for="q in contextualSuggestions"
              :key="q"
              class="w-full text-left px-2.5 py-2 text-xs text-gray-400 hover:text-white bg-surface-100/50 hover:bg-surface-100 border border-surface-200/50 hover:border-brand-500/30 rounded-lg transition-all"
              @click="inputText = q"
            >
              {{ q }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'
import { Bot, Send, Sparkles, RotateCcw, Shield, Database, GitBranch, BookMarked, Code2 } from 'lucide-vue-next'
import { useAIStore } from '@/stores/ai'
import { useAuthStore } from '@/stores/auth'
import type { ChatMessage } from '@/types/ai'

const aiStore = useAIStore()
const auth = useAuthStore()

const inputText = ref('')
const isTyping = ref(false)
const chatContainer = ref<HTMLElement | null>(null)
const showingSQL = ref<string | null>(null)

const aiContext = computed(() => aiStore.aiContext)
const activeRuleCount = computed(() => aiStore.rules.filter(r => r.enabled).length)
const kbReadyCount = computed(() => aiStore.kbDocuments.filter(d => d.status === 'ready').length)

const erpModules = ['purchasing', 'inventory', 'sales', 'accounting', 'production', 'approvals', 'reports', 'master-data']

const welcomeExamples = [
  '"Buat PO untuk vendor ABC senilai Rp 50 Juta"',
  '"Tampilkan stok barang inventaris di bawah batas minimum"',
  '"Buat query laporan ringkasan penjualan Juni 2024"',
  '"Aturan bisnis apa saja yang berlaku untuk Purchase Order?"',
  '"Jelaskan mengapa transaksi PO-2024-0891 ditolak persetujuannya"',
  '"Apa yang tertulis dalam dokumen SOP tentang pendaftaran vendor?"',
]

const contextualSuggestions = computed(() => {
  const module = aiContext.value.activeModule
  if (module === 'purchasing') return [
    'Buat draf PO untuk supplier ABC — 50 unit harga Rp 2Jt per unit',
    'Tampilkan seluruh PO di atas Rp 10Jt yang menunggu persetujuan',
    'Siapa saja vendor yang memiliki invoice jatuh tempo?',
    'Apa isi SOP persetujuan untuk pengadaan barang?',
  ]
  if (module === 'inventory') return [
    'Tampilkan barang dengan stok di bawah minimum',
    'Berapa nilai total aset inventaris di Gudang Utama?',
    'Daftar barang SKU yang tidak bergerak dalam 30 hari terakhir',
    'Buat rekomendasi PO pembelian ulang barang habis',
  ]
  if (module === 'sales') return [
    'Tampilkan seluruh Sales Order aktif bulan ini',
    'Berapa persentase pencapaian target penjualan bulan berjalan?',
    'Daftar pelanggan dengan invoice jatuh tempo',
  ]
  return [
    'Buat PO baru untuk vendor ABC',
    'Tampilkan stok gudang di bawah minimum',
    'Buat query ringkasan penjualan bulan ini',
    'Tampilkan persetujuan tertunda di atas Rp 10Jt',
    'Jelaskan alasan penolakan PO-2024-0891',
    'Bagaimana isi SOP tentang proses kualifikasi vendor baru?',
  ]
})

const contextPlaceholder = computed(() => {
  const m = aiContext.value.activeModule
  return m ? `Tanyakan tentang modul ${m}...` : 'Tanyakan tentang data ERP, aturan bisnis, atau SOP...'
})

function now() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function clearChat() {
  aiStore.clearChat()
}

async function sendMessage() {
  const text = inputText.value.trim()
  if (!text || isTyping.value) return
  inputText.value = ''

  isTyping.value = true
  await aiStore.sendChatRequest(text)
  isTyping.value = false
  await scrollToBottom()
}

async function scrollToBottom() {
  await nextTick()
  if (chatContainer.value) chatContainer.value.scrollTop = chatContainer.value.scrollHeight
}
</script>

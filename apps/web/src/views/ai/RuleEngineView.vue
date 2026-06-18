<template>
  <div class="space-y-6">
    <!-- Penjelasan Halaman / Banner Edukasi -->
    <div class="card bg-brand-500/10 border border-brand-500/25 p-5 flex items-start gap-4">
      <div class="w-10 h-10 rounded-lg bg-brand-500/20 flex items-center justify-center shrink-0">
        <GitBranch :size="20" class="text-brand-400" />
      </div>
      <div>
        <h4 class="text-sm font-semibold text-white">Panduan Penggunaan: Mesin Aturan (Rule Engine)</h4>
        <p class="text-xs text-gray-400 leading-relaxed mt-1">
          Halaman ini digunakan untuk mendefinisikan aturan otomatisasi bisnis bersyarat (**IF-THEN**). 
          Aturan-aturan ini akan berjalan otomatis di seluruh modul ERP, mengevaluasi setiap transaksi, memvalidasi kepatuhan alur kerja, dan memberikan peringatan atau persetujuan otomatis berdasarkan data transaksi.
        </p>
      </div>
    </div>

    <!-- Header -->
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-xl flex items-center justify-center shadow-glow-sm"
          style="background: linear-gradient(135deg,#14b8a6,#6366f1)">
          <GitBranch :size="24" class="text-white" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-white">Mesin Aturan</h1>
          <p class="text-gray-500 text-sm mt-0.5">Aturan otomatisasi IF–THEN yang berjalan di seluruh modul ERP</p>
        </div>
      </div>
      <div class="flex gap-2">
        <span class="badge badge-success">{{ activeRules }} aktif</span>
        <button class="btn-primary" @click="openNewRule">
          <Plus :size="14" /> Aturan Baru
        </button>
      </div>
    </div>

    <!-- Stats row -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <div class="card text-center">
        <p class="text-2xl font-bold text-white">{{ aiStore.rules.length }}</p>
        <p class="text-xs text-gray-500 mt-1">Total Aturan</p>
      </div>
      <div class="card text-center">
        <p class="text-2xl font-bold text-emerald-400">{{ activeRules }}</p>
        <p class="text-xs text-gray-500 mt-1">Aktif</p>
      </div>
      <div class="card text-center">
        <p class="text-2xl font-bold text-brand-400">{{ rulesByModule.purchasing ?? 0 }}</p>
        <p class="text-xs text-gray-500 mt-1">Aturan Pembelian</p>
      </div>
      <div class="card text-center">
        <p class="text-2xl font-bold text-violet-400">{{ rulesByModule.inventory ?? 0 }}</p>
        <p class="text-xs text-gray-500 mt-1">Aturan Inventaris</p>
      </div>
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <!-- Rule list -->
      <div class="xl:col-span-2 space-y-3">
        <!-- Filter -->
        <div class="flex gap-3">
          <div class="relative flex-1">
            <Search :size="13" class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input v-model="ruleSearch" class="input-field pl-8 text-sm" placeholder="Cari aturan..." />
          </div>
          <select v-model="moduleFilter" class="input-field text-sm w-40">
            <option value="">Semua Modul</option>
            <option v-for="m in allModules" :key="m" :value="m" class="capitalize">{{ m }}</option>
          </select>
        </div>

        <!-- Rules -->
        <div class="space-y-3">
          <div
            v-for="rule in filteredRules"
            :key="rule.id"
            :class="[
              'card border transition-all duration-200 cursor-pointer',
              selectedRuleId === rule.id ? 'border-brand-500/50 bg-brand-500/5' : 'border-surface-200 hover:border-brand-500/20'
            ]"
            @click="selectedRuleId = rule.id"
          >
            <div class="flex items-start gap-4">
              <!-- Enable toggle -->
              <div
                class="w-11 h-6 rounded-full flex items-center transition-all duration-200 cursor-pointer shrink-0 mt-1"
                :class="rule.enabled ? 'bg-emerald-500 justify-end' : 'bg-surface-300 justify-start'"
                @click.stop="aiStore.toggleRule(rule.id)"
              >
                <div class="w-4 h-4 bg-white rounded-full mx-1 shadow-sm" />
              </div>

              <!-- Content -->
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <p class="text-sm font-semibold text-white">{{ rule.name }}</p>
                  <span class="badge" :class="`badge-${priorityBadge(rule.priority)}`">P{{ rule.priority }}</span>
                  <span class="badge badge-neutral capitalize">{{ rule.module }}</span>
                  <span v-if="!rule.enabled" class="badge badge-neutral opacity-60">Nonaktif</span>
                </div>
                <p class="text-xs text-gray-500 mt-1">{{ rule.description }}</p>

                <!-- Conditions preview -->
                <div class="mt-3 space-y-1">
                  <div
                    v-for="(cond, i) in rule.conditions"
                    :key="i"
                    class="inline-flex items-center gap-1.5 text-xs bg-surface-100 border border-surface-200 rounded-lg px-2.5 py-1 mr-2"
                  >
                    <span class="text-blue-400 font-mono">{{ cond.entity }}.{{ cond.field }}</span>
                    <span class="text-gray-500">{{ operatorLabel(cond.operator) }}</span>
                    <span class="text-amber-400 font-mono">{{ formatConditionValue(cond.value) }}</span>
                  </div>
                </div>

                <!-- Arrow to actions -->
                <div class="flex items-center gap-2 mt-2">
                  <ArrowRight :size="12" class="text-brand-400" />
                  <div
                    v-for="action in rule.actions"
                    :key="action.type"
                    class="inline-flex items-center gap-1.5 text-xs bg-brand-500/10 border border-brand-500/20 rounded-lg px-2.5 py-1"
                  >
                    <component :is="actionIcon(action.type)" :size="11" class="text-brand-400" />
                    <span class="text-brand-300 capitalize">{{ actionLabel(action.type) }}</span>
                    <span v-if="action.params.approver_role" class="text-gray-500">
                      → {{ action.params.approver_role }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Actions -->
              <div class="flex gap-1 shrink-0">
                <button class="btn-ghost p-1.5" @click.stop="editRule(rule)">
                  <Pencil :size="13" />
                </button>
                <button class="btn-ghost p-1.5" @click.stop="aiStore.removeRule(rule.id)">
                  <Trash2 :size="13" class="text-red-400" />
                </button>
              </div>
            </div>
          </div>

          <div v-if="!filteredRules.length" class="card text-center py-12 text-gray-600 text-sm">
            Tidak ada aturan yang cocok dengan filter pencarian
          </div>
        </div>
      </div>

      <!-- Right panel: Templates + Builder hint -->
      <div class="space-y-4">
        <!-- Built-in templates -->
        <div class="card">
          <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">Template Aturan</h3>
          <div class="space-y-2">
            <button
              v-for="tpl in ruleTemplates"
              :key="tpl.name"
              class="w-full text-left p-3 bg-surface-100/50 hover:bg-surface-100 border border-surface-200/50 hover:border-brand-500/30 rounded-xl transition-all group"
              @click="applyTemplate(tpl)"
            >
              <div class="flex items-center gap-2 mb-1">
                <component :is="tpl.icon" :size="13" class="text-brand-400 shrink-0" />
                <p class="text-xs font-medium text-gray-300 group-hover:text-white">{{ tpl.name }}</p>
              </div>
              <p class="text-xs text-gray-600 leading-relaxed">{{ tpl.description }}</p>
            </button>
          </div>
        </div>

        <!-- Rule test panel -->
        <div class="card">
          <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3 flex items-center gap-2">
            <FlaskConical :size="12" />
            Uji Coba Aturan
          </h3>
          <div class="space-y-2">
            <select class="input-field text-xs">
              <option>Pilih aturan untuk diuji...</option>
              <option v-for="r in aiStore.rules" :key="r.id">{{ r.name }}</option>
            </select>
            <div class="bg-surface-100 rounded-lg p-3">
              <p class="text-xs text-gray-500 mb-1">Nilai nominal transaksi sampel</p>
              <input v-model="testValue" type="number" class="input-field text-xs py-1.5" placeholder="Contoh: 150000000" />
            </div>
            <button class="btn-primary w-full justify-center text-xs py-2" @click="runTest">
              <FlaskConical :size="12" /> Jalankan Pengujian
            </button>
            <div v-if="testResult" class="bg-surface-100 border border-surface-200 rounded-lg p-3 text-xs">
              <p class="font-medium" :class="testResult.triggered ? 'text-amber-400' : 'text-emerald-400'">
                {{ testResult.triggered ? '⚡ Aturan Terpicu' : '✓ Aman (Tidak Terpicu)' }}
              </p>
              <p class="text-gray-500 mt-1">{{ testResult.message }}</p>
            </div>
          </div>
        </div>

        <!-- Architecture info -->
        <div class="card">
          <h3 class="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">Cara Kerjanya</h3>
          <div class="space-y-2 text-xs text-gray-500">
            <div class="flex gap-2">
              <div class="w-5 h-5 rounded-full bg-brand-500/20 flex items-center justify-center shrink-0 text-brand-400 text-xs font-bold">1</div>
              <p>Transaksi dibuat di modul ERP mana pun.</p>
            </div>
            <div class="flex gap-2">
              <div class="w-5 h-5 rounded-full bg-brand-500/20 flex items-center justify-center shrink-0 text-brand-400 text-xs font-bold">2</div>
              <p>Mesin Aturan mengevaluasi aturan yang aktif sesuai prioritas.</p>
            </div>
            <div class="flex gap-2">
              <div class="w-5 h-5 rounded-full bg-brand-500/20 flex items-center justify-center shrink-0 text-brand-400 text-xs font-bold">3</div>
              <p>Aturan yang cocok akan memicu aksi persetujuan atau pemblokiran otomatis.</p>
            </div>
            <div class="flex gap-2">
              <div class="w-5 h-5 rounded-full bg-brand-500/20 flex items-center justify-center shrink-0 text-brand-400 text-xs font-bold">4</div>
              <p>Semua evaluasi aturan tercatat dalam log riwayat audit.</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- New Rule Modal -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div class="w-full max-w-xl bg-surface-50 border border-surface-200 rounded-2xl shadow-card p-6 animate-fade-in space-y-4">
        <h2 class="text-lg font-bold text-white">{{ editingRule ? 'Ubah Aturan' : 'Aturan Baru' }}</h2>
        <div class="grid grid-cols-2 gap-3">
          <div class="col-span-2">
            <label class="block text-xs text-gray-500 mb-1">Nama Aturan</label>
            <input v-model="ruleForm.name" class="input-field text-sm" placeholder="Persetujuan PO Nilai Tinggi" />
          </div>
          <div>
            <label class="block text-xs text-gray-500 mb-1">Modul ERP</label>
            <select v-model="ruleForm.module" class="input-field text-sm">
              <option v-for="m in allModules" :key="m" :value="m" class="capitalize">{{ m }}</option>
            </select>
          </div>
          <div>
            <label class="block text-xs text-gray-500 mb-1">Prioritas (1-99)</label>
            <input v-model.number="ruleForm.priority" type="number" class="input-field text-sm" min="1" max="99" />
          </div>
          <div class="col-span-2">
            <label class="block text-xs text-gray-500 mb-1">Deskripsi Fungsional</label>
            <input v-model="ruleForm.description" class="input-field text-sm" placeholder="Aturan validasi untuk otorisasi manajer" />
          </div>
        </div>

        <!-- Condition builder -->
        <div>
          <p class="text-xs text-gray-500 uppercase tracking-widest mb-2">KONDISI (IF)</p>
          <div class="grid grid-cols-4 gap-2">
            <input v-model="ruleForm.condEntity"   class="input-field text-xs font-mono" placeholder="Entitas (ex: PurchaseOrder)" />
            <input v-model="ruleForm.condField"    class="input-field text-xs font-mono" placeholder="Kolom (ex: total_amount)" />
            <select v-model="ruleForm.condOp"      class="input-field text-xs">
              <option v-for="op in operators" :key="op.value" :value="op.value">{{ op.label }}</option>
            </select>
            <input v-model="ruleForm.condValue"    class="input-field text-xs font-mono" placeholder="Nilai (ex: 100000000)" />
          </div>
        </div>

        <!-- Action -->
        <div>
          <p class="text-xs text-gray-500 uppercase tracking-widest mb-2">AKSI (THEN)</p>
          <div class="grid grid-cols-2 gap-2">
            <select v-model="ruleForm.actionType" class="input-field text-xs">
              <option v-for="a in actionTypes" :key="a.value" :value="a.value">{{ a.label }}</option>
            </select>
            <input v-model="ruleForm.actionParam" class="input-field text-xs" placeholder="Parameter (ex: manajer, direktur)" />
          </div>
        </div>

        <div class="flex gap-2 pt-2">
          <button class="btn-primary flex-1 justify-center" @click="saveRule">
            {{ editingRule ? 'Simpan Perubahan' : 'Buat Aturan' }}
          </button>
          <button class="btn-secondary" @click="showModal = false">Batal</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  GitBranch, Plus, Search, ArrowRight, Pencil, Trash2,
  CheckSquare, Bell, FlaskConical, ShieldAlert, Zap, XCircle, CircleCheck
} from 'lucide-vue-next'
import { useAIStore } from '@/stores/ai'
import type { Rule, RuleOperator, RuleActionType } from '@/types/ai'

const aiStore = useAIStore()

const ruleSearch = ref('')
const moduleFilter = ref('')
const selectedRuleId = ref<string | null>(null)
const showModal = ref(false)
const editingRule = ref<Rule | null>(null)
const testValue = ref(150000000)
const testResult = ref<{ triggered: boolean; message: string } | null>(null)

const allModules = ['purchasing', 'inventory', 'sales', 'accounting', 'production', 'approvals']

const ruleForm = ref({
  name: '', description: '', module: 'purchasing', priority: 5,
  condEntity: '', condField: '', condOp: 'gt' as RuleOperator, condValue: '',
  actionType: 'require_approval' as RuleActionType, actionParam: '',
})

const operators = [
  { value: 'gt', label: '> Lebih dari' }, { value: 'gte', label: '>= Lebih dari atau sama dengan' },
  { value: 'lt', label: '< Kurang dari' }, { value: 'lte', label: '<= Kurang dari atau sama dengan' },
  { value: 'eq', label: '= Sama dengan' }, { value: 'neq', label: '≠ Tidak sama dengan' },
  { value: 'contains', label: 'Mengandung kata' },
]

const actionTypes = [
  { value: 'require_approval', label: 'Wajibkan Persetujuan' },
  { value: 'send_alert', label: 'Kirim Peringatan' },
  { value: 'auto_approve', label: 'Setujui Otomatis' },
  { value: 'block_transaction', label: 'Blokir Transaksi' },
  { value: 'send_email', label: 'Kirim Email Notifikasi' },
]

const activeRules = computed(() => aiStore.rules.filter(r => r.enabled).length)
const rulesByModule = computed(() =>
  aiStore.rules.reduce((acc, r) => {
    acc[r.module] = (acc[r.module] ?? 0) + 1
    return acc
  }, {} as Record<string, number>)
)

const filteredRules = computed(() =>
  aiStore.rules.filter(r => {
    const matchSearch = r.name.toLowerCase().includes(ruleSearch.value.toLowerCase()) || r.description.toLowerCase().includes(ruleSearch.value.toLowerCase())
    const matchModule = !moduleFilter.value || r.module === moduleFilter.value
    return matchSearch && matchModule
  }).sort((a, b) => a.priority - b.priority)
)

function priorityBadge(priority: number) {
  if (priority <= 2) return 'danger'
  if (priority <= 5) return 'warning'
  return 'neutral'
}

function operatorLabel(op: RuleOperator): string {
  const m: Record<string, string> = { gt: '>', gte: '≥', lt: '<', lte: '≤', eq: '=', neq: '≠', contains: 'mengandung' }
  return m[op] ?? op
}

function formatConditionValue(val: string | number | boolean): string {
  if (typeof val === 'number' && val >= 1_000_000) return `Rp ${(val / 1_000_000).toFixed(0)}Jt`
  return String(val)
}

function actionLabel(type: RuleActionType): string {
  const m: Record<string, string> = {
    require_approval: 'Wajib Persetujuan', send_alert: 'Kirim Peringatan',
    auto_approve: 'Setujui Otomatis', block_transaction: 'Blokir', send_email: 'Kirim Email',
    create_record: 'Buat Data Baru', update_field: 'Perbarui Kolom',
  }
  return m[type] ?? type
}

function actionIcon(type: RuleActionType) {
  const m: Record<string, unknown> = {
    require_approval: CheckSquare, send_alert: Bell, auto_approve: CircleCheck,
    block_transaction: XCircle, send_email: Zap,
  }
  return m[type] ?? Zap
}

const ruleTemplates = [
  { name: 'Ambang Batas Persetujuan PO', description: 'JIKA PurchaseOrder.total > 100Jt → Wajibkan Persetujuan Direktur', icon: ShieldAlert },
  { name: 'Peringatan Stok Rendah',       description: 'JIKA Stock.qty < minimum → Kirim Peringatan ke Dashboard',             icon: Bell },
  { name: 'Persetujuan Otomatis PO Kecil',description: 'JIKA PurchaseOrder.total ≤ 5Jt → Setujui otomatis',               icon: CircleCheck },
  { name: 'Blokir Invoice Terlambat', description: 'JIKA Invoice.days_overdue > 90 → Blokir pesanan baru',           icon: XCircle },
]

function applyTemplate(tpl: (typeof ruleTemplates)[0]) {
  editingRule.value = null
  ruleForm.value = {
    name: tpl.name, description: tpl.description, module: 'purchasing', priority: 5,
    condEntity: 'PurchaseOrder', condField: 'total_amount', condOp: 'gt',
    condValue: '100000000', actionType: 'require_approval', actionParam: 'direktur',
  }
  showModal.value = true
}

function openNewRule() {
  editingRule.value = null
  ruleForm.value = { name: '', description: '', module: 'purchasing', priority: 5, condEntity: '', condField: '', condOp: 'gt', condValue: '', actionType: 'require_approval', actionParam: '' }
  showModal.value = true
}

function editRule(rule: Rule) {
  editingRule.value = rule
  const c = rule.conditions[0]
  const a = rule.actions[0]
  ruleForm.value = {
    name: rule.name, description: rule.description, module: rule.module, priority: rule.priority,
    condEntity: c?.entity ?? '', condField: c?.field ?? '', condOp: c?.operator ?? 'gt',
    condValue: String(c?.value ?? ''), actionType: a?.type ?? 'require_approval',
    actionParam: String(a?.params.approver_role ?? a?.params.severity ?? ''),
  }
  showModal.value = true
}

function saveRule() {
  const rule: Rule = {
    id: editingRule.value?.id ?? Date.now().toString(),
    name: ruleForm.value.name,
    description: ruleForm.value.description,
    module: ruleForm.value.module,
    enabled: true,
    priority: ruleForm.value.priority,
    conditionLogic: 'AND',
    conditions: ruleForm.value.condEntity ? [{
      entity: ruleForm.value.condEntity, field: ruleForm.value.condField,
      operator: ruleForm.value.condOp, value: isNaN(+ruleForm.value.condValue) ? ruleForm.value.condValue : +ruleForm.value.condValue,
    }] : [],
    actions: [{ type: ruleForm.value.actionType, params: { approver_role: ruleForm.value.actionParam } }],
    createdAt: editingRule.value?.createdAt ?? new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  if (editingRule.value) aiStore.updateRule(rule.id, rule)
  else aiStore.addRule(rule)
  showModal.value = false
}

function runTest() {
  const triggered = +testValue.value > 100_000_000
  testResult.value = {
    triggered,
    message: triggered
      ? `Nominal Rp ${(+testValue.value / 1_000_000).toFixed(1)}Jt melebihi batas. Persetujuan Direktur wajib diperlukan.`
      : `Nominal Rp ${(+testValue.value / 1_000_000).toFixed(1)}Jt berada dalam batas persetujuan otomatis.`,
  }
}
</script>

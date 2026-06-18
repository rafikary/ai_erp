import { defineStore } from 'pinia'
import { ref } from 'vue'

// ── Types ──────────────────────────────────────────────────────────────────────

export interface JournalLine {
  coaCode: string
  coaName: string
  debit: number
  kredit: number
  description: string
}

export interface JournalEntry {
  id: string
  date: string
  reference: string
  description: string
  totalDebit: number
  totalKredit: number
  status: 'Draft' | 'Posted'
  createdBy: string
  lines: JournalLine[]
}

export interface APRecord {                         // Accounts Payable
  id: string
  date: string
  dueDate: string
  vendorName: string
  invoiceRef: string
  poRef: string
  total: number
  paid: number
  remaining: number
  status: 'Open' | 'Partial' | 'Paid' | 'Overdue'
}

export interface ARRecord {                         // Accounts Receivable
  id: string
  date: string
  dueDate: string
  customerName: string
  invoiceRef: string
  soRef: string
  total: number
  paid: number
  remaining: number
  status: 'Open' | 'Partial' | 'Paid' | 'Overdue'
}

export interface BankReconciliation {
  id: string
  date: string
  bankAccount: string
  bankBalance: number
  bookBalance: number
  difference: number
  status: 'Draft' | 'Completed'
  notes: string
}

// ── Store ──────────────────────────────────────────────────────────────────────

export const useAccountingStore = defineStore('accounting', () => {

  const journalEntries = ref<JournalEntry[]>([
    {
      id: 'JE-202606-0001', date: '2026-06-10', reference: 'SA-202606-0001',
      description: 'Penyesuaian stok opname cold storage Juni 2026',
      totalDebit: 5800000, totalKredit: 5800000, status: 'Posted', createdBy: 'Siti Rahmawati',
      lines: [
        { coaCode: '5-1000', coaName: 'Harga Pokok Penjualan', debit: 5800000, kredit: 0, description: 'Susut beku & selisih opname' },
        { coaCode: '1-1300', coaName: 'Persediaan Barang', debit: 0, kredit: 5800000, description: 'Pengurangan stok fisik' },
      ]
    },
    {
      id: 'JE-202606-0002', date: '2026-06-12', reference: 'INV-CUS-202606-0001',
      description: 'Penjualan produk ayam ke PT Hypermart Indonesia',
      totalDebit: 8949264, totalKredit: 8949264, status: 'Posted', createdBy: 'Siti Rahmawati',
      lines: [
        { coaCode: '1-1200', coaName: 'Piutang Usaha', debit: 8949264, kredit: 0, description: 'Piutang atas penjualan ke Hypermart' },
        { coaCode: '4-1000', coaName: 'Pendapatan Penjualan', debit: 0, kredit: 8080418, description: 'Revenue penjualan bersih' },
        { coaCode: '2-1100', coaName: 'PPN Keluaran', debit: 0, kredit: 868846, description: 'PPN 11% atas penjualan' },
      ]
    },
    {
      id: 'JE-202606-0003', date: '2026-06-11', reference: 'INV-VND-202606-0001',
      description: 'Hutang pembelian bahan baku CV Peternak Mandiri Jaya',
      totalDebit: 11979000, totalKredit: 11979000, status: 'Draft', createdBy: 'Siti Rahmawati',
      lines: [
        { coaCode: '1-1300', coaName: 'Persediaan Barang', debit: 10890000, kredit: 0, description: 'Ayam hidup 495 ekor' },
        { coaCode: '1-1200', coaName: 'PPN Masukan', debit: 1089000, kredit: 0, description: 'PPN 10% atas pembelian' },
        { coaCode: '2-1000', coaName: 'Hutang Usaha', debit: 0, kredit: 11979000, description: 'Hutang ke PMJ' },
      ]
    },
  ])

  const apRecords = ref<APRecord[]>([
    {
      id: 'AP-001', date: '2026-06-11', dueDate: '2026-06-25',
      vendorName: 'CV Peternak Mandiri Jaya', invoiceRef: 'INV-VND-202606-0001', poRef: 'PO-202606-0001',
      total: 11979000, paid: 0, remaining: 11979000, status: 'Open'
    },
    {
      id: 'AP-002', date: '2026-06-01', dueDate: '2026-06-07',
      vendorName: 'UD Kemasan Prima', invoiceRef: 'INV-VND-202605-0003', poRef: 'PO-202605-0005',
      total: 5250000, paid: 5250000, remaining: 0, status: 'Paid'
    },
  ])

  const arRecords = ref<ARRecord[]>([
    {
      id: 'AR-001', date: '2026-06-12', dueDate: '2026-07-12',
      customerName: 'PT Hypermart Indonesia', invoiceRef: 'INV-CUS-202606-0001', soRef: 'SO-202606-0001',
      total: 8949264, paid: 0, remaining: 8949264, status: 'Open'
    },
    {
      id: 'AR-002', date: '2026-05-20', dueDate: '2026-06-03',
      customerName: 'PT Katering Nusantara Rasa', invoiceRef: 'INV-CUS-202605-0002', soRef: 'SO-202605-0012',
      total: 4200000, paid: 4200000, remaining: 0, status: 'Paid'
    },
  ])

  const bankReconciliations = ref<BankReconciliation[]>([
    {
      id: 'RECON-202605', date: '2026-05-31', bankAccount: 'BCA 123-456-7890',
      bankBalance: 8720000000, bookBalance: 8712500000, difference: 7500000,
      status: 'Completed', notes: 'Rekonsiliasi mei. Selisih dari bunga bank yang belum dicatat.'
    },
  ])

  const nowStr = () => new Date().toISOString().replace('T', ' ').substring(0, 16)
  const todayStr = () => new Date().toISOString().split('T')[0]

  function getNextId(prefix: string, list: { id: string }[]) {
    const ym = new Date().toISOString().substring(0, 7).replace('-', '')
    const matches = list.map(i => i.id).filter(id => id.startsWith(`${prefix}-${ym}`))
    if (matches.length === 0) return `${prefix}-${ym}-0001`
    const nums = matches.map(id => parseInt(id.split('-').pop() || '0'))
    return `${prefix}-${ym}-${(Math.max(...nums) + 1).toString().padStart(4, '0')}`
  }

  function addJournal(je: Omit<JournalEntry, 'id' | 'date'>) {
    const id = getNextId('JE', journalEntries.value)
    const entry: JournalEntry = { id, date: todayStr(), ...je }
    journalEntries.value.unshift(entry)
    return id
  }

  function postJournal(id: string) {
    const r = journalEntries.value.find(j => j.id === id)
    if (r && r.status === 'Draft') r.status = 'Posted'
  }

  function payAP(id: string, amount: number) {
    const r = apRecords.value.find(a => a.id === id)
    if (!r) return
    r.paid += amount
    r.remaining = r.total - r.paid
    r.status = r.remaining <= 0 ? 'Paid' : 'Partial'
  }

  function collectAR(id: string, amount: number) {
    const r = arRecords.value.find(a => a.id === id)
    if (!r) return
    r.paid += amount
    r.remaining = r.total - r.paid
    r.status = r.remaining <= 0 ? 'Paid' : 'Partial'
  }

  function addReconciliation(rec: Omit<BankReconciliation, 'id'>) {
    const ym = new Date().toISOString().substring(0, 7).replace('-', '')
    const id = `RECON-${ym}`
    bankReconciliations.value.unshift({ id, ...rec })
  }

  return {
    journalEntries, apRecords, arRecords, bankReconciliations,
    addJournal, postJournal, payAP, collectAR, addReconciliation,
  }
})

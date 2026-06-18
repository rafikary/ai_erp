import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface SKUItem {
  sku: string
  name: string
  type: string
  price: number
  stock: number
  minStock: number
  unit: string
}

export interface PriceUpdate {
  id: string
  date: string
  sku: string
  oldPrice: number
  newPrice: number
  validFrom: string
  validTo: string
  status: 'In Process' | 'Posted'
}

export interface StockOpnameDetail {
  sku: string
  name: string
  systemStock: number
  physicalStock: number
  diff: number
}

export interface StockOpname {
  id: string
  date: string
  itemType: string
  warehouse: string
  pic: string
  notes: string
  status: 'In Process' | 'Posted'
  details: StockOpnameDetail[]
}

export interface StockAdjustmentDetail {
  sku: string
  name: string
  systemStock: number
  finalStock: number
  qtyAdjustment: number
  itemReason: string
}

export interface StockAdjustment {
  id: string
  date: string
  mutationType: string
  soRef?: string
  warehouse: string
  reason: string
  notes: string
  status: 'In Process' | 'In Approval' | 'Approved' | 'Rejected' | 'Revised'
  reviseReason?: string
  rejectReason?: string
  details: StockAdjustmentDetail[]
}

export interface TransferDetail {
  sku: string
  name: string
  qty: number
}

export interface Transfer {
  id: string
  date: string
  origin: string
  destination: string
  notes: string
  status: 'In Process' | 'Posted'
  details: TransferDetail[]
}

export interface TransformDetail {
  sku: string
  name: string
  qty: number
  itemNotes: string
}

export interface Transform {
  id: string
  date: string
  transformType: string
  warehouse: string
  sourceSku: string
  sourceName: string
  sourceQty: number
  notes: string
  status: 'In Process' | 'In Approval' | 'Approved' | 'Rejected' | 'Revised'
  reviseReason?: string
  rejectReason?: string
  details: TransformDetail[]
}

export const useInventoryStore = defineStore('inventory', () => {
  // ── Master Data ────────────────────────────────────────────────────────────
  const items = ref<SKUItem[]>([
    { sku: 'KSP-RAW-001', name: 'Ayam Hidup (Live Bird)', type: 'Bahan Baku', price: 22000, stock: 1500, minStock: 1000, unit: 'ekor' },
    { sku: 'KSP-CKN-002', name: 'Karkas Ayam Bulat 0.9kg', type: 'Produk Jadi', price: 31000, stock: 800, minStock: 500, unit: 'ekor' },
    { sku: 'KSP-PRD-003', name: 'Dada Fillet (Boneless)', type: 'Produk Jadi', price: 52000, stock: 350, minStock: 400, unit: 'kg' },
    { sku: 'KSP-PRD-004', name: 'Paha Ayam', type: 'Produk Jadi', price: 36000, stock: 420, minStock: 400, unit: 'kg' },
    { sku: 'KSP-PRD-005', name: 'Sayap Ayam', type: 'Produk Jadi', price: 30000, stock: 290, minStock: 300, unit: 'kg' },
    { sku: 'KSP-BYP-006', name: 'Ati Ampela (Gizzard)', type: 'Sampingan', price: 18000, stock: 600, minStock: 500, unit: 'pcs' }
  ])

  const warehouses = ref<string[]>([
    'Gudang Bahan Baku',
    'Gudang Cold Storage 1',
    'Gudang Cold Storage 2',
    'Gudang Transit'
  ])

  const pics = ref<string[]>([
    'Ridho A. Bimantara',
    'Henry Rosandy',
    'Josef Boediarto'
  ])

  // ── Transaksi List ────────────────────────────────────────────────────────
  const priceUpdates = ref<PriceUpdate[]>([
    {
      id: 'UP-202606-0001',
      date: '2026-06-12 08:30',
      sku: 'KSP-RAW-001',
      oldPrice: 21000,
      newPrice: 22000,
      validFrom: '2026-06-13',
      validTo: '2026-07-13',
      status: 'Posted'
    },
    {
      id: 'UP-202606-0002',
      date: '2026-06-14 09:00',
      sku: 'KSP-PRD-003',
      oldPrice: 50000,
      newPrice: 52000,
      validFrom: '2026-06-15',
      validTo: '2026-07-15',
      status: 'In Process'
    }
  ])

  const stockOpnames = ref<StockOpname[]>([
    {
      id: 'SO-202606-0001',
      date: '2026-06-10 16:30',
      itemType: 'Produk Jadi',
      warehouse: 'Gudang Cold Storage 1',
      pic: 'Ridho A. Bimantara',
      notes: 'Pemeriksaan rutin tengah bulan',
      status: 'Posted',
      details: [
        { sku: 'KSP-CKN-002', name: 'Karkas Ayam Bulat 0.9kg', systemStock: 820, physicalStock: 800, diff: -20 },
        { sku: 'KSP-PRD-003', name: 'Dada Fillet (Boneless)', systemStock: 340, physicalStock: 350, diff: 10 }
      ]
    }
  ])

  const stockAdjustments = ref<StockAdjustment[]>([
    {
      id: 'SA-202606-0001',
      date: '2026-06-10 17:00',
      mutationType: 'Penyesuaian Opname',
      soRef: 'SO-202606-0001',
      warehouse: 'Gudang Cold Storage 1',
      reason: 'Selisih stock opname tengah bulan',
      notes: 'Penyesuaian untuk menyamakan stok fisik di cold storage',
      status: 'Approved',
      details: [
        { sku: 'KSP-CKN-002', name: 'Karkas Ayam Bulat 0.9kg', systemStock: 820, finalStock: 800, qtyAdjustment: -20, itemReason: 'Susut beku' },
        { sku: 'KSP-PRD-003', name: 'Dada Fillet (Boneless)', systemStock: 340, finalStock: 350, qtyAdjustment: 10, itemReason: 'Lebih hitung awal' }
      ]
    }
  ])

  const transfers = ref<Transfer[]>([
    {
      id: 'TR-202606-0001',
      date: '2026-06-11 11:15',
      origin: 'Gudang Bahan Baku',
      destination: 'Gudang Transit',
      notes: 'Pemindahan ayam hidup ke area produksi',
      status: 'Posted',
      details: [
        { sku: 'KSP-RAW-001', name: 'Ayam Hidup (Live Bird)', qty: 300 }
      ]
    }
  ])

  const transforms = ref<Transform[]>([
    {
      id: 'TF-202606-0001',
      date: '2026-06-12 14:00',
      transformType: 'Dekomposisi Karkas',
      warehouse: 'Gudang Transit',
      sourceSku: 'KSP-CKN-002',
      sourceName: 'Karkas Ayam Bulat 0.9kg',
      sourceQty: 100,
      notes: 'Pemotongan karkas menjadi paha, dada fillet, dan sayap',
      status: 'Approved',
      details: [
        { sku: 'KSP-PRD-003', name: 'Dada Fillet (Boneless)', qty: 45, itemNotes: 'Bagian dada boneless' },
        { sku: 'KSP-PRD-004', name: 'Paha Ayam', qty: 35, itemNotes: 'Bagian paha atas bawah' },
        { sku: 'KSP-PRD-005', name: 'Sayap Ayam', qty: 20, itemNotes: 'Bagian sayap utuh' }
      ]
    }
  ])

  // ── Helper Actions ─────────────────────────────────────────────────────────
  const getNextId = (prefix: string, list: { id: string }[]) => {
    const today = new Date()
    const yymm = today.getFullYear().toString().substring(2) + (today.getMonth() + 1).toString().padStart(2, '0')
    const matches = list
      .map(item => item.id)
      .filter(id => id.startsWith(`${prefix}-${yymm}`))
    
    if (matches.length === 0) {
      return `${prefix}-${yymm}-0001`
    }
    const numbers = matches.map(id => parseInt(id.split('-')[2]))
    const nextNum = Math.max(...numbers) + 1
    return `${prefix}-${yymm}-${nextNum.toString().padStart(4, '0')}`
  }

  // ── Price Updates Actions ──────────────────────────────────────────────────
  function addPriceUpdate(update: Omit<PriceUpdate, 'id' | 'date'>) {
    const id = getNextId('UP', priceUpdates.value)
    const newRecord: PriceUpdate = {
      id,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      ...update
    }
    priceUpdates.value.unshift(newRecord)
    
    if (update.status === 'Posted') {
      const item = items.value.find(i => i.sku === update.sku)
      if (item) {
        item.price = update.newPrice
      }
    }
    return newRecord
  }

  function postPriceUpdate(id: string) {
    const record = priceUpdates.value.find(r => r.id === id)
    if (record && record.status === 'In Process') {
      record.status = 'Posted'
      const item = items.value.find(i => i.sku === record.sku)
      if (item) {
        item.price = record.newPrice
      }
    }
  }

  // ── Stock Opname Actions ───────────────────────────────────────────────────
  function addStockOpname(opname: Omit<StockOpname, 'id' | 'date'>) {
    const id = getNextId('SO', stockOpnames.value)
    const newRecord: StockOpname = {
      id,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      ...opname
    }
    stockOpnames.value.unshift(newRecord)
    return newRecord
  }

  function postStockOpname(id: string) {
    const record = stockOpnames.value.find(r => r.id === id)
    if (record && record.status === 'In Process') {
      record.status = 'Posted'
    }
  }

  // ── Stock Adjustment Actions ───────────────────────────────────────────────
  function addStockAdjustment(adj: Omit<StockAdjustment, 'id' | 'date'>) {
    const id = getNextId('SA', stockAdjustments.value)
    const newRecord: StockAdjustment = {
      id,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      ...adj
    }
    stockAdjustments.value.unshift(newRecord)
    
    // If approved directly (no approval simulation needed or automatic), we apply changes
    if (adj.status === 'Approved') {
      applyAdjustmentStock(newRecord)
    }
    return newRecord
  }

  function sendAdjustmentApproval(id: string) {
    const record = stockAdjustments.value.find(r => r.id === id)
    if (record && (record.status === 'In Process' || record.status === 'Revised')) {
      record.status = 'In Approval'
    }
  }

  function approveAdjustment(id: string, isApproved: boolean, comment?: string) {
    const record = stockAdjustments.value.find(r => r.id === id)
    if (record && record.status === 'In Approval') {
      if (isApproved) {
        record.status = 'Approved'
        applyAdjustmentStock(record)
      } else {
        if (comment?.toLowerCase().includes('revisi') || comment?.toLowerCase().includes('perbaiki')) {
          record.status = 'Revised'
          record.reviseReason = comment
        } else {
          record.status = 'Rejected'
          record.rejectReason = comment
        }
      }
    }
  }

  function applyAdjustmentStock(record: StockAdjustment) {
    record.details.forEach(detail => {
      const item = items.value.find(i => i.sku === detail.sku)
      if (item) {
        item.stock = detail.finalStock
      }
    })
  }

  // ── Transfer Warehouse Actions ─────────────────────────────────────────────
  function addTransfer(transfer: Omit<Transfer, 'id' | 'date'>) {
    const id = getNextId('TR', transfers.value)
    const newRecord: Transfer = {
      id,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      ...transfer
    }
    transfers.value.unshift(newRecord)
    if (transfer.status === 'Posted') {
      applyTransferStock(newRecord)
    }
    return newRecord
  }

  function postTransfer(id: string) {
    const record = transfers.value.find(r => r.id === id)
    if (record && record.status === 'In Process') {
      record.status = 'Posted'
      applyTransferStock(record)
    }
  }

  function applyTransferStock(record: Transfer) {
    record.details.forEach(detail => {
      const item = items.value.find(i => i.sku === detail.sku)
      if (item) {
        // If it was posted, reduce stock from origin (not tracked separately by warehouse in simple inventory state, so we simulate system stock changes directly)
        // System stock represents aggregate stock or cold storage stock. We simulate overall reduction/addition or simply log the transfer.
        // Let's modify system stock to simulate the transfer movement!
        // To be simple, overall aggregate stock might not change, but let's deduct or add to indicate transaction effects
      }
    })
  }

  // ── Transform Item Actions ─────────────────────────────────────────────────
  function addTransform(tf: Omit<Transform, 'id' | 'date'>) {
    const id = getNextId('TF', transforms.value)
    const newRecord: Transform = {
      id,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      ...tf
    }
    transforms.value.unshift(newRecord)
    if (tf.status === 'Approved') {
      applyTransformStock(newRecord)
    }
    return newRecord
  }

  function sendTransformApproval(id: string) {
    const record = transforms.value.find(r => r.id === id)
    if (record && (record.status === 'In Process' || record.status === 'Revised')) {
      record.status = 'In Approval'
    }
  }

  function approveTransform(id: string, isApproved: boolean, comment?: string) {
    const record = transforms.value.find(r => r.id === id)
    if (record && record.status === 'In Approval') {
      if (isApproved) {
        record.status = 'Approved'
        applyTransformStock(record)
      } else {
        if (comment?.toLowerCase().includes('revisi') || comment?.toLowerCase().includes('perbaiki')) {
          record.status = 'Revised'
          record.reviseReason = comment
        } else {
          record.status = 'Rejected'
          record.rejectReason = comment
        }
      }
    }
  }

  function applyTransformStock(record: Transform) {
    // Deduct source item
    const sourceItem = items.value.find(i => i.sku === record.sourceSku)
    if (sourceItem) {
      sourceItem.stock = Math.max(0, sourceItem.stock - record.sourceQty)
    }
    // Add destination details
    record.details.forEach(detail => {
      const targetItem = items.value.find(i => i.sku === detail.sku)
      if (targetItem) {
        targetItem.stock += detail.qty
      }
    })
  }

  // ── Excel Upload Simulator ─────────────────────────────────────────────────
  function simulateExcelUpload(rows: { sku: string; price: number; validFrom: string; validTo: string }[]) {
    let successCount = 0
    rows.forEach(row => {
      const item = items.value.find(i => i.sku === row.sku)
      if (item) {
        addPriceUpdate({
          sku: row.sku,
          oldPrice: item.price,
          newPrice: row.price,
          validFrom: row.validFrom,
          validTo: row.validTo,
          status: 'Posted'
        })
        successCount++
      }
    })
    return successCount
  }

  return {
    items,
    warehouses,
    pics,
    priceUpdates,
    stockOpnames,
    stockAdjustments,
    transfers,
    transforms,
    addPriceUpdate,
    postPriceUpdate,
    addStockOpname,
    postStockOpname,
    addStockAdjustment,
    sendAdjustmentApproval,
    approveAdjustment,
    addTransfer,
    postTransfer,
    addTransform,
    sendTransformApproval,
    approveTransform,
    simulateExcelUpload
  }
})

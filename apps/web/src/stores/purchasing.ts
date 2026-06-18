import { defineStore } from 'pinia'
import { ref } from 'vue'

// ── Types ──────────────────────────────────────────────────────────────────────

export interface PODetail {
  sku: string
  name: string
  qty: number
  unit: string
  unitPrice: number
  totalPrice: number
}

export interface PurchaseOrder {
  id: string
  date: string
  vendorId: string
  vendorName: string
  deliveryDate: string
  warehouse: string
  notes: string
  status: 'Draft' | 'In Approval' | 'Approved' | 'Rejected' | 'Revised' | 'Delivered' | 'Invoiced'
  reviseReason?: string
  rejectReason?: string
  details: PODetail[]
}

export interface GoodsReceiptDetail {
  sku: string
  name: string
  unit: string
  orderedQty: number
  receivedQty: number
  qcStatus: 'OK' | 'Rejected' | 'Partial'
}

export interface GoodsReceipt {
  id: string
  date: string
  poRef: string
  vendorName: string
  warehouse: string
  receivedBy: string
  notes: string
  status: 'Draft' | 'Posted'
  details: GoodsReceiptDetail[]
}

export interface VendorInvoiceDetail {
  sku: string
  name: string
  qty: number
  unit: string
  unitPrice: number
  totalPrice: number
}

export interface VendorInvoice {
  id: string
  date: string
  dueDate: string
  poRef: string
  grRef: string
  vendorName: string
  invoiceNo: string   // vendor's invoice number
  subtotal: number
  tax: number
  total: number
  status: 'Draft' | 'Verified' | 'Paid' | 'Overdue'
  details: VendorInvoiceDetail[]
}

// ── Store ──────────────────────────────────────────────────────────────────────

export const usePurchasingStore = defineStore('purchasing', () => {

  const purchaseOrders = ref<PurchaseOrder[]>([
    {
      id: 'PO-202606-0001', date: '2026-06-08 09:00',
      vendorId: 'VND-001', vendorName: 'CV Peternak Mandiri Jaya',
      deliveryDate: '2026-06-10', warehouse: 'Gudang Bahan Baku',
      notes: 'Pengadaan ayam hidup untuk produksi minggu ke-2',
      status: 'Delivered',
      details: [
        { sku: 'KSP-RAW-001', name: 'Ayam Hidup (Live Bird)', qty: 500, unit: 'ekor', unitPrice: 22000, totalPrice: 11000000 }
      ]
    },
    {
      id: 'PO-202606-0002', date: '2026-06-10 14:30',
      vendorId: 'VND-003', vendorName: 'UD Kemasan Prima',
      deliveryDate: '2026-06-13', warehouse: 'Gudang Cold Storage 1',
      notes: 'Pengadaan packaging bulanan',
      status: 'Approved',
      details: [
        { sku: 'KSP-PKG-007', name: 'Styrofoam Tray 28x22cm', qty: 10000, unit: 'pcs', unitPrice: 850, totalPrice: 8500000 },
        { sku: 'KSP-PKG-008', name: 'Plastik Wrap 30cm Roll', qty: 50, unit: 'roll', unitPrice: 45000, totalPrice: 2250000 }
      ]
    },
    {
      id: 'PO-202606-0003', date: '2026-06-13 10:00',
      vendorId: 'VND-001', vendorName: 'CV Peternak Mandiri Jaya',
      deliveryDate: '2026-06-16', warehouse: 'Gudang Bahan Baku',
      notes: 'Pengadaan rutin mingguan',
      status: 'In Approval',
      details: [
        { sku: 'KSP-RAW-001', name: 'Ayam Hidup (Live Bird)', qty: 600, unit: 'ekor', unitPrice: 22000, totalPrice: 13200000 }
      ]
    },
    {
      id: 'PO-202606-0004', date: '2026-06-14 11:00',
      vendorId: 'VND-002', vendorName: 'PT Sumber Pakan Nusantara',
      deliveryDate: '2026-06-18', warehouse: 'Gudang Bahan Baku',
      notes: 'Pakan konsentrat untuk kandang penyimpanan',
      status: 'Draft',
      details: [
        { sku: 'KSP-RAW-001', name: 'Pakan Konsentrat 511', qty: 2000, unit: 'kg', unitPrice: 6500, totalPrice: 13000000 }
      ]
    },
  ])

  const goodsReceipts = ref<GoodsReceipt[]>([
    {
      id: 'GR-202606-0001', date: '2026-06-10 11:00',
      poRef: 'PO-202606-0001', vendorName: 'CV Peternak Mandiri Jaya',
      warehouse: 'Gudang Bahan Baku', receivedBy: 'Ridho A. Bimantara',
      notes: 'Barang diterima dalam kondisi baik. Timbang ulang OK.',
      status: 'Posted',
      details: [
        { sku: 'KSP-RAW-001', name: 'Ayam Hidup (Live Bird)', unit: 'ekor', orderedQty: 500, receivedQty: 495, qcStatus: 'Partial' }
      ]
    },
  ])

  const vendorInvoices = ref<VendorInvoice[]>([
    {
      id: 'INV-VND-202606-0001', date: '2026-06-11', dueDate: '2026-06-25',
      poRef: 'PO-202606-0001', grRef: 'GR-202606-0001',
      vendorName: 'CV Peternak Mandiri Jaya', invoiceNo: 'PMJ/INV/2026/0612',
      subtotal: 10890000, tax: 1089000, total: 11979000,
      status: 'Verified',
      details: [
        { sku: 'KSP-RAW-001', name: 'Ayam Hidup (Live Bird)', qty: 495, unit: 'ekor', unitPrice: 22000, totalPrice: 10890000 }
      ]
    },
  ])

  // ── Helpers ────────────────────────────────────────────────────────────────
  const nowStr = () => new Date().toISOString().replace('T', ' ').substring(0, 16)
  const todayStr = () => new Date().toISOString().split('T')[0]

  function getNextId(prefix: string, list: { id: string }[]) {
    const ym = new Date().toISOString().substring(0, 7).replace('-', '')
    const matches = list.map(i => i.id).filter(id => id.startsWith(`${prefix}-${ym}`))
    if (matches.length === 0) return `${prefix}-${ym}-0001`
    const nums = matches.map(id => parseInt(id.split('-').pop() || '0'))
    return `${prefix}-${ym}-${(Math.max(...nums) + 1).toString().padStart(4, '0')}`
  }

  // ── PO Actions ─────────────────────────────────────────────────────────────
  function addPO(po: Omit<PurchaseOrder, 'id' | 'date'>) {
    const id = getNextId('PO', purchaseOrders.value)
    purchaseOrders.value.unshift({ id, date: nowStr(), ...po })
    return id
  }

  function sendPOApproval(id: string) {
    const r = purchaseOrders.value.find(p => p.id === id)
    if (r && (r.status === 'Draft' || r.status === 'Revised')) r.status = 'In Approval'
  }

  function approvePO(id: string, approved: boolean, comment?: string) {
    const r = purchaseOrders.value.find(p => p.id === id)
    if (!r || r.status !== 'In Approval') return
    if (approved) {
      r.status = 'Approved'
    } else {
      const isRevise = comment?.toLowerCase().includes('revisi') || comment?.toLowerCase().includes('perbaiki')
      r.status = isRevise ? 'Revised' : 'Rejected'
      isRevise ? (r.reviseReason = comment) : (r.rejectReason = comment)
    }
  }

  // ── GR Actions ─────────────────────────────────────────────────────────────
  function addGR(gr: Omit<GoodsReceipt, 'id' | 'date'>) {
    const id = getNextId('GR', goodsReceipts.value)
    goodsReceipts.value.unshift({ id, date: nowStr(), ...gr })
    // Mark PO as Delivered
    const po = purchaseOrders.value.find(p => p.id === gr.poRef)
    if (po && po.status === 'Approved') po.status = 'Delivered'
    return id
  }

  function postGR(id: string) {
    const r = goodsReceipts.value.find(g => g.id === id)
    if (r && r.status === 'Draft') r.status = 'Posted'
  }

  // ── Invoice Actions ────────────────────────────────────────────────────────
  function addInvoice(inv: Omit<VendorInvoice, 'id' | 'date'>) {
    const id = getNextId('INV-VND', vendorInvoices.value)
    vendorInvoices.value.unshift({ id, date: todayStr(), ...inv })
    // Mark PO as Invoiced
    const po = purchaseOrders.value.find(p => p.id === inv.poRef)
    if (po) po.status = 'Invoiced'
    return id
  }

  function payInvoice(id: string) {
    const r = vendorInvoices.value.find(i => i.id === id)
    if (r && r.status === 'Verified') r.status = 'Paid'
  }

  // computed counts
  const pendingPOCount = () => purchaseOrders.value.filter(p => p.status === 'In Approval').length

  return {
    purchaseOrders, goodsReceipts, vendorInvoices,
    addPO, sendPOApproval, approvePO,
    addGR, postGR,
    addInvoice, payInvoice,
    pendingPOCount,
  }
})

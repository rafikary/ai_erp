import { defineStore } from 'pinia'
import { ref } from 'vue'

// ── Types ──────────────────────────────────────────────────────────────────────

export interface SODetail {
  sku: string
  name: string
  qty: number
  unit: string
  unitPrice: number
  discount: number   // persen
  totalPrice: number
}

export interface SalesOrder {
  id: string
  date: string
  customerId: string
  customerName: string
  deliveryDate: string
  deliveryAddress: string
  salesPic: string
  notes: string
  status: 'Draft' | 'In Approval' | 'Approved' | 'Rejected' | 'Revised' | 'Delivered' | 'Invoiced'
  reviseReason?: string
  rejectReason?: string
  details: SODetail[]
}

export interface DeliveryOrderDetail {
  sku: string
  name: string
  unit: string
  orderedQty: number
  deliveredQty: number
}

export interface DeliveryOrder {
  id: string
  date: string
  soRef: string
  customerName: string
  deliveryAddress: string
  driver: string
  vehicle: string
  notes: string
  status: 'Draft' | 'Shipped' | 'Delivered'
  details: DeliveryOrderDetail[]
}

export interface CustomerInvoice {
  id: string
  date: string
  dueDate: string
  soRef: string
  doRef: string
  customerName: string
  subtotal: number
  discount: number
  tax: number
  total: number
  status: 'Draft' | 'Sent' | 'Paid' | 'Overdue'
  details: SODetail[]
}

// ── Store ──────────────────────────────────────────────────────────────────────

export const useSalesStore = defineStore('sales', () => {

  const salesOrders = ref<SalesOrder[]>([
    {
      id: 'SO-202606-0001', date: '2026-06-09 10:30',
      customerId: 'CUS-001', customerName: 'PT Hypermart Indonesia',
      deliveryDate: '2026-06-12', deliveryAddress: 'Gedung WTC Mangga Dua, Jakarta Utara',
      salesPic: 'Lia Permatasari', notes: 'Order mingguan reguler Hypermart',
      status: 'Delivered',
      details: [
        { sku: 'KSP-PRD-003', name: 'Dada Fillet (Boneless)', qty: 100, unit: 'kg', unitPrice: 52000, discount: 0, totalPrice: 5200000 },
        { sku: 'KSP-PRD-004', name: 'Paha Ayam', qty: 80, unit: 'kg', unitPrice: 36000, discount: 0, totalPrice: 2880000 },
      ]
    },
    {
      id: 'SO-202606-0002', date: '2026-06-11 09:00',
      customerId: 'CUS-004', customerName: 'PT Katering Nusantara Rasa',
      deliveryDate: '2026-06-14', deliveryAddress: 'Jl. Raya Serpong No. 5, Tangerang Selatan',
      salesPic: 'Lia Permatasari', notes: 'Pesanan katering event corporate',
      status: 'Approved',
      details: [
        { sku: 'KSP-CKN-002', name: 'Karkas Ayam Bulat 0.9kg', qty: 150, unit: 'ekor', unitPrice: 31000, discount: 5, totalPrice: 4417500 },
      ]
    },
    {
      id: 'SO-202606-0003', date: '2026-06-14 13:00',
      customerId: 'CUS-002', customerName: 'CV Warung Ayam Barokah',
      deliveryDate: '2026-06-16', deliveryAddress: 'Jl. Pahlawan No. 23, Depok',
      salesPic: 'Lia Permatasari', notes: 'Order mingguan',
      status: 'In Approval',
      details: [
        { sku: 'KSP-PRD-005', name: 'Sayap Ayam', qty: 50, unit: 'kg', unitPrice: 30000, discount: 0, totalPrice: 1500000 },
        { sku: 'KSP-BYP-006', name: 'Ati Ampela (Gizzard)', qty: 30, unit: 'pcs', unitPrice: 18000, discount: 0, totalPrice: 540000 },
      ]
    },
    {
      id: 'SO-202606-0004', date: '2026-06-15 08:00',
      customerId: 'CUS-003', customerName: 'Koperasi Karyawan BUMN Cilegon',
      deliveryDate: '2026-06-18', deliveryAddress: 'Komplek BUMN Cilegon, Banten',
      salesPic: 'Lia Permatasari', notes: 'Pesanan paket sembako',
      status: 'Draft',
      details: [
        { sku: 'KSP-CKN-002', name: 'Karkas Ayam Bulat 0.9kg', qty: 200, unit: 'ekor', unitPrice: 31000, discount: 3, totalPrice: 6014000 },
      ]
    },
  ])

  const deliveryOrders = ref<DeliveryOrder[]>([
    {
      id: 'DO-202606-0001', date: '2026-06-12 06:00',
      soRef: 'SO-202606-0001', customerName: 'PT Hypermart Indonesia',
      deliveryAddress: 'Gedung WTC Mangga Dua, Jakarta Utara',
      driver: 'Supri Yanto', vehicle: 'B 1234 XY (Box Pendingin)',
      notes: 'Perlu tanda tangan SPB dari gudang Hypermart',
      status: 'Delivered',
      details: [
        { sku: 'KSP-PRD-003', name: 'Dada Fillet (Boneless)', unit: 'kg', orderedQty: 100, deliveredQty: 100 },
        { sku: 'KSP-PRD-004', name: 'Paha Ayam', unit: 'kg', orderedQty: 80, deliveredQty: 78 },
      ]
    },
  ])

  const customerInvoices = ref<CustomerInvoice[]>([
    {
      id: 'INV-CUS-202606-0001', date: '2026-06-12', dueDate: '2026-07-12',
      soRef: 'SO-202606-0001', doRef: 'DO-202606-0001',
      customerName: 'PT Hypermart Indonesia',
      subtotal: 8062400, discount: 0, tax: 886864, total: 8949264,
      status: 'Sent',
      details: [
        { sku: 'KSP-PRD-003', name: 'Dada Fillet (Boneless)', qty: 100, unit: 'kg', unitPrice: 52000, discount: 0, totalPrice: 5200000 },
        { sku: 'KSP-PRD-004', name: 'Paha Ayam', qty: 78, unit: 'kg', unitPrice: 36000, discount: 0, totalPrice: 2808000 },
      ]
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

  function addSO(so: Omit<SalesOrder, 'id' | 'date'>) {
    const id = getNextId('SO', salesOrders.value)
    salesOrders.value.unshift({ id, date: nowStr(), ...so })
    return id
  }

  function sendSOApproval(id: string) {
    const r = salesOrders.value.find(s => s.id === id)
    if (r && (r.status === 'Draft' || r.status === 'Revised')) r.status = 'In Approval'
  }

  function approveSO(id: string, approved: boolean, comment?: string) {
    const r = salesOrders.value.find(s => s.id === id)
    if (!r || r.status !== 'In Approval') return
    if (approved) {
      r.status = 'Approved'
    } else {
      const isRevise = comment?.toLowerCase().includes('revisi') || comment?.toLowerCase().includes('perbaiki')
      r.status = isRevise ? 'Revised' : 'Rejected'
      isRevise ? (r.reviseReason = comment) : (r.rejectReason = comment)
    }
  }

  function addDO(doItem: Omit<DeliveryOrder, 'id' | 'date'>) {
    const id = getNextId('DO', deliveryOrders.value)
    deliveryOrders.value.unshift({ id, date: nowStr(), ...doItem })
    const so = salesOrders.value.find(s => s.id === doItem.soRef)
    if (so && so.status === 'Approved') so.status = 'Delivered'
    return id
  }

  function shipDO(id: string) {
    const r = deliveryOrders.value.find(d => d.id === id)
    if (r && r.status === 'Draft') r.status = 'Shipped'
  }

  function deliverDO(id: string) {
    const r = deliveryOrders.value.find(d => d.id === id)
    if (r && r.status === 'Shipped') r.status = 'Delivered'
  }

  function addInvoice(inv: Omit<CustomerInvoice, 'id' | 'date'>) {
    const id = getNextId('INV-CUS', customerInvoices.value)
    customerInvoices.value.unshift({ id, date: todayStr(), ...inv })
    const so = salesOrders.value.find(s => s.id === inv.soRef)
    if (so) so.status = 'Invoiced'
    return id
  }

  function payInvoice(id: string) {
    const r = customerInvoices.value.find(i => i.id === id)
    if (r) r.status = 'Paid'
  }

  return {
    salesOrders, deliveryOrders, customerInvoices,
    addSO, sendSOApproval, approveSO,
    addDO, shipDO, deliverDO,
    addInvoice, payInvoice,
  }
})

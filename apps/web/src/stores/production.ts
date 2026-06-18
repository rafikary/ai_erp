import { defineStore } from 'pinia'
import { ref } from 'vue'

// ── Types ──────────────────────────────────────────────────────────────────────

export interface BOMComponent {
  sku: string
  name: string
  qty: number
  unit: string
}

export interface BOM {
  id: string
  productSku: string
  productName: string
  outputQty: number
  outputUnit: string
  version: string
  isActive: boolean
  components: BOMComponent[]
  createdAt: string
}

export interface WorkOrderDetail {
  sku: string
  name: string
  plannedQty: number
  actualQty: number
  unit: string
}

export interface WorkOrder {
  id: string
  date: string
  bomId: string
  productName: string
  plannedQty: number
  actualQty: number
  outputUnit: string
  warehouse: string
  scheduledStart: string
  scheduledEnd: string
  actualStart?: string
  actualEnd?: string
  operator: string
  notes: string
  status: 'Draft' | 'Released' | 'In Progress' | 'Completed' | 'Cancelled'
  details: WorkOrderDetail[]
}

export interface ProductionSchedule {
  id: string
  date: string
  woRef: string
  productName: string
  plannedQty: number
  shift: '1' | '2' | '3'
  line: string
  operator: string
  status: 'Scheduled' | 'Running' | 'Done' | 'Cancelled'
}

// ── Store ──────────────────────────────────────────────────────────────────────

export const useProductionStore = defineStore('production', () => {

  const boms = ref<BOM[]>([
    {
      id: 'BOM-001', productSku: 'KSP-CKN-002', productName: 'Karkas Ayam Bulat 0.9kg',
      outputQty: 1, outputUnit: 'ekor', version: 'v1.0', isActive: true,
      components: [
        { sku: 'KSP-RAW-001', name: 'Ayam Hidup (Live Bird)', qty: 1.3, unit: 'ekor' },
      ],
      createdAt: '2024-01-10'
    },
    {
      id: 'BOM-002', productSku: 'KSP-PRD-003', productName: 'Dada Fillet (Boneless)',
      outputQty: 1, outputUnit: 'kg', version: 'v1.0', isActive: true,
      components: [
        { sku: 'KSP-CKN-002', name: 'Karkas Ayam Bulat 0.9kg', qty: 2.2, unit: 'ekor' },
      ],
      createdAt: '2024-01-10'
    },
    {
      id: 'BOM-003', productSku: 'KSP-PRD-004', productName: 'Paha Ayam',
      outputQty: 1, outputUnit: 'kg', version: 'v1.0', isActive: true,
      components: [
        { sku: 'KSP-CKN-002', name: 'Karkas Ayam Bulat 0.9kg', qty: 1.8, unit: 'ekor' },
      ],
      createdAt: '2024-01-10'
    },
  ])

  const workOrders = ref<WorkOrder[]>([
    {
      id: 'WO-202606-0001', date: '2026-06-10 07:00',
      bomId: 'BOM-001', productName: 'Karkas Ayam Bulat 0.9kg',
      plannedQty: 300, actualQty: 294, outputUnit: 'ekor',
      warehouse: 'Gudang Cold Storage 1',
      scheduledStart: '2026-06-10', scheduledEnd: '2026-06-10',
      actualStart: '2026-06-10 07:30', actualEnd: '2026-06-10 15:00',
      operator: 'Henry Rosandy', notes: 'Produksi karkas pagi shift 1',
      status: 'Completed',
      details: [
        { sku: 'KSP-CKN-002', name: 'Karkas Ayam Bulat 0.9kg', plannedQty: 300, actualQty: 294, unit: 'ekor' }
      ]
    },
    {
      id: 'WO-202606-0002', date: '2026-06-13 08:00',
      bomId: 'BOM-002', productName: 'Dada Fillet (Boneless)',
      plannedQty: 200, actualQty: 0, outputUnit: 'kg',
      warehouse: 'Gudang Cold Storage 1',
      scheduledStart: '2026-06-16', scheduledEnd: '2026-06-16',
      operator: 'Henry Rosandy', notes: 'Fillet boneless untuk order Hypermart',
      status: 'Released',
      details: [
        { sku: 'KSP-PRD-003', name: 'Dada Fillet (Boneless)', plannedQty: 200, actualQty: 0, unit: 'kg' }
      ]
    },
    {
      id: 'WO-202606-0003', date: '2026-06-14 10:00',
      bomId: 'BOM-003', productName: 'Paha Ayam',
      plannedQty: 150, actualQty: 0, outputUnit: 'kg',
      warehouse: 'Gudang Cold Storage 2',
      scheduledStart: '2026-06-17', scheduledEnd: '2026-06-17',
      operator: 'Henry Rosandy', notes: '',
      status: 'Draft',
      details: [
        { sku: 'KSP-PRD-004', name: 'Paha Ayam', plannedQty: 150, actualQty: 0, unit: 'kg' }
      ]
    },
  ])

  const schedules = ref<ProductionSchedule[]>([
    { id: 'SCH-202606-0001', date: '2026-06-10', woRef: 'WO-202606-0001', productName: 'Karkas Ayam Bulat 0.9kg', plannedQty: 300, shift: '1', line: 'Line A', operator: 'Henry Rosandy', status: 'Done' },
    { id: 'SCH-202606-0002', date: '2026-06-16', woRef: 'WO-202606-0002', productName: 'Dada Fillet (Boneless)', plannedQty: 200, shift: '1', line: 'Line B', operator: 'Henry Rosandy', status: 'Scheduled' },
    { id: 'SCH-202606-0003', date: '2026-06-17', woRef: 'WO-202606-0003', productName: 'Paha Ayam', plannedQty: 150, shift: '2', line: 'Line A', operator: 'Henry Rosandy', status: 'Scheduled' },
  ])

  const nowStr = () => new Date().toISOString().replace('T', ' ').substring(0, 16)
  function getNextId(prefix: string, list: { id: string }[]) {
    const ym = new Date().toISOString().substring(0, 7).replace('-', '')
    const matches = list.map(i => i.id).filter(id => id.startsWith(`${prefix}-${ym}`))
    if (matches.length === 0) return `${prefix}-${ym}-0001`
    const nums = matches.map(id => parseInt(id.split('-').pop() || '0'))
    return `${prefix}-${ym}-${(Math.max(...nums) + 1).toString().padStart(4, '0')}`
  }

  function addWO(wo: Omit<WorkOrder, 'id' | 'date'>) {
    const id = getNextId('WO', workOrders.value)
    workOrders.value.unshift({ id, date: nowStr(), ...wo })
    return id
  }

  function releaseWO(id: string) {
    const r = workOrders.value.find(w => w.id === id)
    if (r && r.status === 'Draft') r.status = 'Released'
  }

  function startWO(id: string) {
    const r = workOrders.value.find(w => w.id === id)
    if (r && r.status === 'Released') { r.status = 'In Progress'; r.actualStart = nowStr() }
    // Update schedule
    const sch = schedules.value.find(s => s.woRef === id)
    if (sch) sch.status = 'Running'
  }

  function completeWO(id: string, actualQty: number) {
    const r = workOrders.value.find(w => w.id === id)
    if (r && r.status === 'In Progress') { r.status = 'Completed'; r.actualQty = actualQty; r.actualEnd = nowStr() }
    const sch = schedules.value.find(s => s.woRef === id)
    if (sch) sch.status = 'Done'
  }

  function addSchedule(sch: Omit<ProductionSchedule, 'id'>) {
    const id = getNextId('SCH', schedules.value)
    schedules.value.unshift({ id, ...sch })
  }

  return { boms, workOrders, schedules, addWO, releaseWO, startWO, completeWO, addSchedule }
})

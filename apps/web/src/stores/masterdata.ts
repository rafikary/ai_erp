import { defineStore } from 'pinia'
import { ref } from 'vue'

// ── Types ──────────────────────────────────────────────────────────────────────

export interface Vendor {
  id: string
  code: string
  name: string
  category: string
  contact: string
  phone: string
  email: string
  address: string
  npwp: string
  paymentTerm: number   // days
  status: 'Aktif' | 'Tidak Aktif' | 'Blacklist'
  createdAt: string
}

export interface Customer {
  id: string
  code: string
  name: string
  category: string
  contact: string
  phone: string
  email: string
  address: string
  npwp: string
  creditLimit: number
  paymentTerm: number
  status: 'Aktif' | 'Tidak Aktif'
  createdAt: string
}

export interface Product {
  id: string
  sku: string
  name: string
  category: string
  uom: string           // Unit of Measure
  type: 'Bahan Baku' | 'Produk Jadi' | 'Sampingan' | 'Packaging'
  costPrice: number
  sellPrice: number
  minStock: number
  status: 'Aktif' | 'Tidak Aktif'
  createdAt: string
}

export interface COA {
  id: string
  code: string
  name: string
  type: 'Aset' | 'Kewajiban' | 'Ekuitas' | 'Pendapatan' | 'Beban'
  normalBalance: 'Debit' | 'Kredit'
  level: 1 | 2 | 3
  parentCode: string
  isActive: boolean
  createdAt: string
}

export interface Employee {
  id: string
  nik: string
  name: string
  department: string
  position: string
  phone: string
  email: string
  joinDate: string
  status: 'Aktif' | 'Tidak Aktif' | 'Cuti'
  role: 'Admin' | 'Manager' | 'Staff' | 'Operator'
  createdAt: string
}

// ── Store ──────────────────────────────────────────────────────────────────────

export const useMasterDataStore = defineStore('masterdata', () => {

  // ── Vendors ────────────────────────────────────────────────────────────────
  const vendors = ref<Vendor[]>([
    {
      id: 'VND-001', code: 'VND-001', name: 'CV Peternak Mandiri Jaya', category: 'Supplier Ayam',
      contact: 'Budi Santoso', phone: '0812-3456-7890', email: 'budi@peternakmandiri.co.id',
      address: 'Jl. Raya Ciawi No. 45, Bogor', npwp: '01.234.567.8-901.000',
      paymentTerm: 14, status: 'Aktif', createdAt: '2024-01-15'
    },
    {
      id: 'VND-002', code: 'VND-002', name: 'PT Sumber Pakan Nusantara', category: 'Supplier Pakan',
      contact: 'Hendra Wijaya', phone: '0813-9876-5432', email: 'hendra@spn.co.id',
      address: 'Kawasan Industri Bekasi Km 23, Bekasi', npwp: '02.345.678.9-012.000',
      paymentTerm: 30, status: 'Aktif', createdAt: '2024-02-01'
    },
    {
      id: 'VND-003', code: 'VND-003', name: 'UD Kemasan Prima', category: 'Supplier Packaging',
      contact: 'Sari Dewi', phone: '0878-1122-3344', email: 'sari@kemasanprima.com',
      address: 'Jl. Industri Barat No. 12, Tangerang', npwp: '03.456.789.0-123.000',
      paymentTerm: 21, status: 'Aktif', createdAt: '2024-03-10'
    },
    {
      id: 'VND-004', code: 'VND-004', name: 'PT Logistik Cepat Sejahtera', category: 'Jasa Logistik',
      contact: 'Ahmad Fajar', phone: '0856-5544-3322', email: 'fajar@logistikcs.co.id',
      address: 'Jl. Gatot Subroto No. 88, Jakarta', npwp: '04.567.890.1-234.000',
      paymentTerm: 7, status: 'Tidak Aktif', createdAt: '2024-01-20'
    },
  ])

  // ── Customers ──────────────────────────────────────────────────────────────
  const customers = ref<Customer[]>([
    {
      id: 'CUS-001', code: 'CUS-001', name: 'PT Hypermart Indonesia', category: 'Supermarket',
      contact: 'Rina Kusuma', phone: '021-5555-1234', email: 'procurement@hypermart.co.id',
      address: 'Gedung WTC Mangga Dua, Jakarta Utara', npwp: '11.222.333.4-567.000',
      creditLimit: 500000000, paymentTerm: 30, status: 'Aktif', createdAt: '2024-01-05'
    },
    {
      id: 'CUS-002', code: 'CUS-002', name: 'CV Warung Ayam Barokah', category: 'Restoran',
      contact: 'Pak Jono', phone: '0815-7788-9900', email: 'jono@warungbarokah.com',
      address: 'Jl. Pahlawan No. 23, Depok', npwp: '22.333.444.5-678.000',
      creditLimit: 50000000, paymentTerm: 14, status: 'Aktif', createdAt: '2024-02-15'
    },
    {
      id: 'CUS-003', code: 'CUS-003', name: 'Koperasi Karyawan BUMN Cilegon', category: 'Koperasi',
      contact: 'Bambang S.', phone: '0254-377-1234', email: 'kop.karyawan@bumn.co.id',
      address: 'Komplek BUMN Cilegon, Banten', npwp: '33.444.555.6-789.000',
      creditLimit: 200000000, paymentTerm: 21, status: 'Aktif', createdAt: '2024-03-01'
    },
    {
      id: 'CUS-004', code: 'CUS-004', name: 'PT Katering Nusantara Rasa', category: 'Katering',
      contact: 'Dewi Lestari', phone: '0812-4455-6677', email: 'dewi@kateringnr.co.id',
      address: 'Jl. Raya Serpong No. 5, Tangerang Selatan', npwp: '44.555.666.7-890.000',
      creditLimit: 150000000, paymentTerm: 14, status: 'Aktif', createdAt: '2024-04-10'
    },
  ])

  // ── Products ───────────────────────────────────────────────────────────────
  const products = ref<Product[]>([
    { id: 'PRD-001', sku: 'KSP-RAW-001', name: 'Ayam Hidup (Live Bird)', category: 'Bahan Baku', uom: 'ekor', type: 'Bahan Baku', costPrice: 22000, sellPrice: 0, minStock: 1000, status: 'Aktif', createdAt: '2024-01-01' },
    { id: 'PRD-002', sku: 'KSP-CKN-002', name: 'Karkas Ayam Bulat 0.9kg', category: 'Produk Jadi', uom: 'ekor', type: 'Produk Jadi', costPrice: 28000, sellPrice: 31000, minStock: 500, status: 'Aktif', createdAt: '2024-01-01' },
    { id: 'PRD-003', sku: 'KSP-PRD-003', name: 'Dada Fillet (Boneless)', category: 'Produk Jadi', uom: 'kg', type: 'Produk Jadi', costPrice: 46000, sellPrice: 52000, minStock: 400, status: 'Aktif', createdAt: '2024-01-01' },
    { id: 'PRD-004', sku: 'KSP-PRD-004', name: 'Paha Ayam', category: 'Produk Jadi', uom: 'kg', type: 'Produk Jadi', costPrice: 32000, sellPrice: 36000, minStock: 400, status: 'Aktif', createdAt: '2024-01-01' },
    { id: 'PRD-005', sku: 'KSP-PRD-005', name: 'Sayap Ayam', category: 'Produk Jadi', uom: 'kg', type: 'Produk Jadi', costPrice: 25000, sellPrice: 30000, minStock: 300, status: 'Aktif', createdAt: '2024-01-01' },
    { id: 'PRD-006', sku: 'KSP-BYP-006', name: 'Ati Ampela (Gizzard)', category: 'Sampingan', uom: 'pcs', type: 'Sampingan', costPrice: 12000, sellPrice: 18000, minStock: 500, status: 'Aktif', createdAt: '2024-01-01' },
    { id: 'PRD-007', sku: 'KSP-PKG-007', name: 'Styrofoam Tray 28x22cm', category: 'Packaging', uom: 'pcs', type: 'Packaging', costPrice: 850, sellPrice: 0, minStock: 5000, status: 'Aktif', createdAt: '2024-01-15' },
    { id: 'PRD-008', sku: 'KSP-PKG-008', name: 'Plastik Wrap 30cm Roll', category: 'Packaging', uom: 'roll', type: 'Packaging', costPrice: 45000, sellPrice: 0, minStock: 100, status: 'Aktif', createdAt: '2024-01-15' },
  ])

  // ── Chart of Accounts ──────────────────────────────────────────────────────
  const coa = ref<COA[]>([
    { id: 'COA-001', code: '1-0000', name: 'ASET', type: 'Aset', normalBalance: 'Debit', level: 1, parentCode: '', isActive: true, createdAt: '2024-01-01' },
    { id: 'COA-002', code: '1-1000', name: 'Aset Lancar', type: 'Aset', normalBalance: 'Debit', level: 2, parentCode: '1-0000', isActive: true, createdAt: '2024-01-01' },
    { id: 'COA-003', code: '1-1100', name: 'Kas & Setara Kas', type: 'Aset', normalBalance: 'Debit', level: 3, parentCode: '1-1000', isActive: true, createdAt: '2024-01-01' },
    { id: 'COA-004', code: '1-1200', name: 'Piutang Usaha', type: 'Aset', normalBalance: 'Debit', level: 3, parentCode: '1-1000', isActive: true, createdAt: '2024-01-01' },
    { id: 'COA-005', code: '1-1300', name: 'Persediaan Barang', type: 'Aset', normalBalance: 'Debit', level: 3, parentCode: '1-1000', isActive: true, createdAt: '2024-01-01' },
    { id: 'COA-006', code: '2-0000', name: 'KEWAJIBAN', type: 'Kewajiban', normalBalance: 'Kredit', level: 1, parentCode: '', isActive: true, createdAt: '2024-01-01' },
    { id: 'COA-007', code: '2-1000', name: 'Hutang Usaha', type: 'Kewajiban', normalBalance: 'Kredit', level: 2, parentCode: '2-0000', isActive: true, createdAt: '2024-01-01' },
    { id: 'COA-008', code: '2-1100', name: 'Hutang Jangka Pendek', type: 'Kewajiban', normalBalance: 'Kredit', level: 3, parentCode: '2-1000', isActive: true, createdAt: '2024-01-01' },
    { id: 'COA-009', code: '3-0000', name: 'EKUITAS', type: 'Ekuitas', normalBalance: 'Kredit', level: 1, parentCode: '', isActive: true, createdAt: '2024-01-01' },
    { id: 'COA-010', code: '4-0000', name: 'PENDAPATAN', type: 'Pendapatan', normalBalance: 'Kredit', level: 1, parentCode: '', isActive: true, createdAt: '2024-01-01' },
    { id: 'COA-011', code: '4-1000', name: 'Pendapatan Penjualan', type: 'Pendapatan', normalBalance: 'Kredit', level: 2, parentCode: '4-0000', isActive: true, createdAt: '2024-01-01' },
    { id: 'COA-012', code: '5-0000', name: 'BEBAN', type: 'Beban', normalBalance: 'Debit', level: 1, parentCode: '', isActive: true, createdAt: '2024-01-01' },
    { id: 'COA-013', code: '5-1000', name: 'Harga Pokok Penjualan (HPP)', type: 'Beban', normalBalance: 'Debit', level: 2, parentCode: '5-0000', isActive: true, createdAt: '2024-01-01' },
    { id: 'COA-014', code: '5-2000', name: 'Beban Operasional', type: 'Beban', normalBalance: 'Debit', level: 2, parentCode: '5-0000', isActive: true, createdAt: '2024-01-01' },
    { id: 'COA-015', code: '5-2100', name: 'Beban Gaji & Tunjangan', type: 'Beban', normalBalance: 'Debit', level: 3, parentCode: '5-2000', isActive: true, createdAt: '2024-01-01' },
  ])

  // ── Employees ──────────────────────────────────────────────────────────────
  const employees = ref<Employee[]>([
    { id: 'EMP-001', nik: '202401001', name: 'Ridho A. Bimantara', department: 'Gudang & Logistik', position: 'Kepala Gudang', phone: '0812-1111-2222', email: 'ridho@ksp.co.id', joinDate: '2022-03-01', status: 'Aktif', role: 'Manager', createdAt: '2022-03-01' },
    { id: 'EMP-002', nik: '202401002', name: 'Henry Rosandy', department: 'Produksi', position: 'Supervisor Produksi', phone: '0813-3333-4444', email: 'henry@ksp.co.id', joinDate: '2021-07-15', status: 'Aktif', role: 'Manager', createdAt: '2021-07-15' },
    { id: 'EMP-003', nik: '202401003', name: 'Josef Boediarto', department: 'QC & Compliance', position: 'Quality Control Lead', phone: '0857-5555-6666', email: 'josef@ksp.co.id', joinDate: '2022-11-01', status: 'Aktif', role: 'Staff', createdAt: '2022-11-01' },
    { id: 'EMP-004', nik: '202401004', name: 'Siti Rahmawati', department: 'Keuangan', position: 'Accounting Manager', phone: '0878-7777-8888', email: 'siti@ksp.co.id', joinDate: '2020-05-20', status: 'Aktif', role: 'Manager', createdAt: '2020-05-20' },
    { id: 'EMP-005', nik: '202401005', name: 'Dodi Firmansyah', department: 'Pembelian', position: 'Purchasing Staff', phone: '0856-9999-0000', email: 'dodi@ksp.co.id', joinDate: '2023-02-14', status: 'Aktif', role: 'Staff', createdAt: '2023-02-14' },
    { id: 'EMP-006', nik: '202401006', name: 'Lia Permatasari', department: 'Penjualan', position: 'Sales Executive', phone: '0819-1234-5678', email: 'lia@ksp.co.id', joinDate: '2023-06-01', status: 'Aktif', role: 'Staff', createdAt: '2023-06-01' },
  ])

  // ── Helpers ────────────────────────────────────────────────────────────────
  const getNextCode = (prefix: string, list: { code: string }[]) => {
    const matching = list
      .map(i => i.code)
      .filter(c => c.startsWith(prefix + '-'))
      .map(c => parseInt(c.split('-')[1] || '0', 10))
      .filter(n => !isNaN(n))
    const next = matching.length > 0 ? Math.max(...matching) + 1 : 1
    return `${prefix}-${next.toString().padStart(3, '0')}`
  }

  const now = () => new Date().toISOString().split('T')[0]

  // ── Vendor CRUD ────────────────────────────────────────────────────────────
  function addVendor(v: Omit<Vendor, 'id' | 'code' | 'createdAt'>) {
    const code = getNextCode('VND', vendors.value)
    vendors.value.unshift({ id: code, code, createdAt: now(), ...v })
  }
  function updateVendor(id: string, patch: Partial<Vendor>) {
    const i = vendors.value.findIndex(v => v.id === id)
    if (i !== -1) vendors.value[i] = { ...vendors.value[i], ...patch }
  }
  function deleteVendor(id: string) {
    vendors.value = vendors.value.filter(v => v.id !== id)
  }

  // ── Customer CRUD ──────────────────────────────────────────────────────────
  function addCustomer(c: Omit<Customer, 'id' | 'code' | 'createdAt'>) {
    const code = getNextCode('CUS', customers.value)
    customers.value.unshift({ id: code, code, createdAt: now(), ...c })
  }
  function updateCustomer(id: string, patch: Partial<Customer>) {
    const i = customers.value.findIndex(c => c.id === id)
    if (i !== -1) customers.value[i] = { ...customers.value[i], ...patch }
  }
  function deleteCustomer(id: string) {
    customers.value = customers.value.filter(c => c.id !== id)
  }

  // ── Product CRUD ───────────────────────────────────────────────────────────
  function addProduct(p: Omit<Product, 'id' | 'createdAt'>) {
    const id = `PRD-${(products.value.length + 1).toString().padStart(3, '0')}`
    products.value.unshift({ id, createdAt: now(), ...p })
  }
  function updateProduct(id: string, patch: Partial<Product>) {
    const i = products.value.findIndex(p => p.id === id)
    if (i !== -1) products.value[i] = { ...products.value[i], ...patch }
  }

  // ── Employee CRUD ──────────────────────────────────────────────────────────
  function addEmployee(e: Omit<Employee, 'id' | 'createdAt'>) {
    const id = `EMP-${(employees.value.length + 1).toString().padStart(3, '0')}`
    employees.value.unshift({ id, createdAt: now(), ...e })
  }
  function updateEmployee(id: string, patch: Partial<Employee>) {
    const i = employees.value.findIndex(e => e.id === id)
    if (i !== -1) employees.value[i] = { ...employees.value[i], ...patch }
  }

  return {
    vendors, customers, products, coa, employees,
    addVendor, updateVendor, deleteVendor,
    addCustomer, updateCustomer, deleteCustomer,
    addProduct, updateProduct,
    addEmployee, updateEmployee,
  }
})

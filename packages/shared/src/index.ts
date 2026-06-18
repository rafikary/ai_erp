// Shared types between frontend and backend API responses
export interface ApiResponse<T = unknown> {
  data: T
  message?: string
  status: 'success' | 'error'
}

export interface PaginatedResponse<T = unknown> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface User {
  id: string
  name: string
  email: string
  role: 'admin' | 'manager' | 'operator' | 'viewer'
  avatar: string | null
  permissions: string[]
  clientId?: string
}

export type TransactionStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'posted' | 'closed'
export type Priority = 'low' | 'medium' | 'high' | 'critical'
export type Module = 'purchasing' | 'inventory' | 'sales' | 'accounting' | 'production' | 'approvals' | 'reports' | 'master-data' | 'admin'

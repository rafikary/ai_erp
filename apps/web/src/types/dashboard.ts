export interface StatCard {
  id: string
  label: string
  value: string | number
  change: number
  changeLabel: string
  icon: string
  color: 'brand' | 'emerald' | 'amber' | 'red' | 'violet'
}

export interface ActivityItem {
  id: string
  user: string
  action: string
  module: string
  timestamp: string
  status: 'success' | 'pending' | 'failed'
}

export interface ApprovalItem {
  id: string
  title: string
  requester: string
  module: string
  amount?: number
  submittedAt: string
  priority: 'high' | 'medium' | 'low'
}

export interface ModuleShortcut {
  id: string
  name: string
  icon: string
  route: string
  color: string
  description: string
}

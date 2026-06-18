import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { requiresAuth: false }
    },
    {
      path: '/',
      component: () => import('@/layouts/AppLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'dashboard',
          component: () => import('@/views/DashboardView.vue')
        },
        {
          path: 'purchasing',
          name: 'purchasing',
          component: () => import('@/views/modules/PurchasingView.vue')
        },
        {
          path: 'inventory',
          name: 'inventory',
          component: () => import('@/views/modules/InventoryView.vue')
        },
        {
          path: 'sales',
          name: 'sales',
          component: () => import('@/views/modules/SalesView.vue')
        },
        {
          path: 'accounting',
          name: 'accounting',
          component: () => import('@/views/modules/AccountingView.vue')
        },
        {
          path: 'production',
          name: 'production',
          component: () => import('@/views/modules/ProductionView.vue')
        },
        {
          path: 'approvals',
          name: 'approvals',
          component: () => import('@/views/modules/ApprovalsView.vue')
        },
        {
          path: 'reports',
          name: 'reports',
          component: () => import('@/views/modules/ReportsView.vue')
        },
        {
          path: 'master-data',
          name: 'master-data',
          component: () => import('@/views/modules/MasterDataView.vue')
        },
        {
          path: 'ai-assistant',
          name: 'ai-assistant',
          component: () => import('@/views/modules/AIAssistantView.vue')
        },
        {
          path: 'admin',
          name: 'admin',
          component: () => import('@/views/modules/AdminView.vue')
        },
        // ── AI Layer ──────────────────────────────────────────────────────────
        {
          path: 'ai-studio',
          name: 'ai-studio',
          component: () => import('@/views/ai/AIStudioView.vue')
        },
        {
          path: 'knowledge-base',
          name: 'knowledge-base',
          component: () => import('@/views/ai/KnowledgeBaseView.vue')
        },
        {
          path: 'metadata',
          name: 'metadata',
          component: () => import('@/views/ai/MetadataEngineView.vue')
        },
        {
          path: 'rule-engine',
          name: 'rule-engine',
          component: () => import('@/views/ai/RuleEngineView.vue')
        },
        {
          path: 'dynamic/:entityId',
          name: 'dynamic-module',
          component: () => import('@/views/ai/DynamicModuleView.vue')
        }
      ]
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/'
    }
  ]
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth !== false && !auth.isAuthenticated) {
    return { name: 'login' }
  }
  if (to.name === 'login' && auth.isAuthenticated) {
    return { name: 'dashboard' }
  }
})

export default router

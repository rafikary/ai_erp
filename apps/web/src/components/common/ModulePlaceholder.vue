<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between flex-wrap gap-3">
      <div class="flex items-center gap-4">
        <div
          class="w-12 h-12 rounded-xl flex items-center justify-center shadow-glow-sm"
          :style="{ background: `linear-gradient(135deg, ${color}, ${color}aa)` }"
        >
          <component :is="iconComponent" :size="24" class="text-white" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-white">{{ title }}</h1>
          <p class="text-gray-500 text-sm mt-0.5">{{ description }}</p>
        </div>
      </div>
      <div class="flex gap-2 flex-wrap">
        <button
          v-for="action in actions"
          :key="action"
          class="btn-primary text-xs py-2"
        >
          <Plus :size="13" />
          {{ action }}
        </button>
      </div>
    </div>

    <!-- Mini stats -->
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <div
        v-for="stat in stats"
        :key="stat.label"
        class="card text-center hover:border-brand-500/30 transition-colors duration-200"
      >
        <p class="text-2xl font-bold text-white">{{ stat.value }}</p>
        <p class="text-xs text-gray-500 mt-1 leading-relaxed">{{ stat.label }}</p>
      </div>
    </div>

    <!-- Coming soon body -->
    <div class="card flex flex-col items-center justify-center py-20 text-center">
      <div
        class="w-16 h-16 rounded-2xl flex items-center justify-center mb-5 shadow-glow"
        :style="{ background: `linear-gradient(135deg, ${color}33, ${color}11)`, border: `1px solid ${color}40` }"
      >
        <component :is="iconComponent" :size="28" :style="{ color }" />
      </div>
      <h2 class="text-xl font-semibold text-white mb-2">Modul {{ title }}</h2>
      <p class="text-gray-500 text-sm max-w-md">
        Modul ini merupakan bagian dari roadmap Platform Enterprise OPS. Implementasi penuh mencakup manajemen transaksi, alur persetujuan, jejak audit, dan pelaporan terintegrasi.
      </p>
      <div class="flex gap-3 mt-6">
        <span class="badge badge-info">Dalam Pengembangan</span>
        <span class="badge badge-neutral">Roadmap v2.0</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import * as LucideIcons from 'lucide-vue-next'
import { Plus } from 'lucide-vue-next'

const props = defineProps<{
  title: string
  description: string
  icon: string
  color: string
  stats: Array<{ label: string; value: string }>
  actions: string[]
}>()

const iconComponent = computed(() =>
  (LucideIcons as Record<string, unknown>)[props.icon] || LucideIcons.Circle
)
</script>

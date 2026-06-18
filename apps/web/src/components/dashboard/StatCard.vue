<template>
  <div class="stat-card">
    <!-- Gradient accent -->
    <div
      class="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10 blur-2xl"
      :class="glowClass"
    />

    <div class="flex items-start justify-between relative">
      <div>
        <p class="text-xs font-medium text-gray-500 uppercase tracking-wide">{{ card.label }}</p>
        <p class="text-2xl font-bold text-white mt-1">{{ card.value }}</p>
        <div class="flex items-center gap-1.5 mt-2">
          <div
            :class="[
              'flex items-center gap-1 text-xs font-medium px-1.5 py-0.5 rounded',
              card.change >= 0
                ? 'text-emerald-400 bg-emerald-500/10'
                : 'text-red-400 bg-red-500/10'
            ]"
          >
            <TrendingUp v-if="card.change >= 0" :size="11" />
            <TrendingDown v-else :size="11" />
            {{ Math.abs(card.change) }}%
          </div>
          <span class="text-xs text-gray-600">{{ card.changeLabel }}</span>
        </div>
      </div>

      <div
        class="flex items-center justify-center w-12 h-12 rounded-xl"
        :class="iconBgClass"
      >
        <component :is="iconComponent" :size="22" :class="iconColorClass" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import * as LucideIcons from 'lucide-vue-next'
import { TrendingUp, TrendingDown } from 'lucide-vue-next'
import type { StatCard } from '@/types/dashboard'

const props = defineProps<{ card: StatCard }>()

const colorMap = {
  brand:   { glow: 'bg-brand-500',   iconBg: 'bg-brand-500/15',   iconColor: 'text-brand-400' },
  emerald: { glow: 'bg-emerald-500', iconBg: 'bg-emerald-500/15', iconColor: 'text-emerald-400' },
  amber:   { glow: 'bg-amber-500',   iconBg: 'bg-amber-500/15',   iconColor: 'text-amber-400' },
  red:     { glow: 'bg-red-500',     iconBg: 'bg-red-500/15',     iconColor: 'text-red-400' },
  violet:  { glow: 'bg-violet-500',  iconBg: 'bg-violet-500/15',  iconColor: 'text-violet-400' },
}

const glowClass = computed(() => colorMap[props.card.color]?.glow ?? 'bg-brand-500')
const iconBgClass = computed(() => colorMap[props.card.color]?.iconBg ?? 'bg-brand-500/15')
const iconColorClass = computed(() => colorMap[props.card.color]?.iconColor ?? 'text-brand-400')
const iconComponent = computed(() => (LucideIcons as Record<string, unknown>)[props.card.icon] || LucideIcons.Activity)
</script>

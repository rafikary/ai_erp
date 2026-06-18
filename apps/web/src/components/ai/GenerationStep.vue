<template>
  <div class="flex items-center gap-3 py-1.5">
    <!-- Icon with status -->
    <div class="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-all duration-300"
      :class="isDone ? 'bg-emerald-500/20' : isActive ? 'bg-brand-500/20' : 'bg-surface-200'">
      <CheckCircle v-if="isDone" :size="13" class="text-emerald-400" />
      <Loader2 v-else-if="isActive" :size="13" class="text-brand-400 animate-spin" />
      <component v-else :is="iconComponent" :size="13" class="text-gray-600" />
    </div>
    <!-- Label -->
    <span class="text-sm transition-colors duration-200"
      :class="isDone ? 'text-emerald-400' : isActive ? 'text-white' : 'text-gray-600'">
      {{ step.label }}
    </span>
    <!-- Done tick -->
    <span v-if="isDone" class="ml-auto text-xs text-emerald-500">✓</span>
    <span v-else-if="isActive" class="ml-auto">
      <span class="inline-flex gap-0.5">
        <span class="w-1 h-1 bg-brand-400 rounded-full animate-bounce" style="animation-delay:0ms"/>
        <span class="w-1 h-1 bg-brand-400 rounded-full animate-bounce" style="animation-delay:120ms"/>
        <span class="w-1 h-1 bg-brand-400 rounded-full animate-bounce" style="animation-delay:240ms"/>
      </span>
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import * as LucideIcons from 'lucide-vue-next'
import { CheckCircle, Loader2 } from 'lucide-vue-next'

const props = defineProps<{
  step: { label: string; icon: string; index: number }
  activeStep: number
}>()

// Use explicit index from parent instead of brittle label-based lookup
const isDone = computed(() => props.step.index < props.activeStep)
const isActive = computed(() => props.step.index === props.activeStep)
const iconComponent = computed(() => (LucideIcons as Record<string, unknown>)[props.step.icon] || LucideIcons.Circle)
</script>

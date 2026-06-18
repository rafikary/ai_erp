<template>
  <router-link
    :to="item.route"
    custom
    v-slot="{ isActive, navigate }"
  >
    <div
      :class="[
        isActive
          ? (ai ? 'nav-item-ai-active' : 'nav-item-active')
          : (ai ? 'nav-item-ai' : 'nav-item')
      ]"
      :title="collapsed ? item.label : undefined"
      @click="navigate"
    >
      <component :is="iconComponent" :size="17" class="shrink-0" />
      <span v-if="!collapsed" class="truncate">{{ item.label }}</span>
    </div>
  </router-link>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import * as LucideIcons from 'lucide-vue-next'

const props = defineProps<{
  item: { label: string; icon: string; route: string }
  collapsed: boolean
  ai?: boolean
}>()

const iconComponent = computed(() => {
  return (LucideIcons as Record<string, unknown>)[props.item.icon] || LucideIcons.Circle
})
</script>

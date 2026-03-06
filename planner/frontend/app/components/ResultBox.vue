<script setup lang="ts">
import { ref, onMounted } from 'vue'

defineProps<{
  status: 'warning' | 'safe'
  matches: string[]
}>()

const visible = ref(false)

onMounted(() => {
  requestAnimationFrame(() => {
    visible.value = true
  })
})
</script>

<template>
  <div
    :class="[
      'mt-6 rounded-lg border px-4 py-3 text-sm transition-opacity duration-300',
      status === 'warning'
        ? 'border-red-200 bg-red-50 text-red-800'
        : 'border-emerald-200 bg-emerald-50 text-emerald-800',
      visible ? 'opacity-100' : 'opacity-0'
    ]"
    role="alert"
    aria-live="polite"
  >
    <template v-if="status === 'warning'">
      <p class="font-medium">
        ⚠ This product may contain allergens: {{ matches.join(', ') }}
      </p>
    </template>
    <template v-else>
      <p class="font-medium">
        ✓ This product appears safe based on your allergen list.
      </p>
    </template>
  </div>
</template>

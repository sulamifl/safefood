<script setup lang="ts">
defineProps<{
  fileName: string
}>()

const emit = defineEmits<{
  fileChange: [file: File | null]
}>()

function handleChange(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  emit('fileChange', file ?? null)
}
</script>

<template>
  <div>
    <label
      for="label-upload"
      class="block text-sm font-medium text-slate-800 mb-1"
    >
      Product label image
    </label>
    <label
      for="label-upload"
      class="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center cursor-pointer transition-colors hover:border-slate-400 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-600 focus-within:ring-offset-2 focus-within:ring-offset-slate-50"
    >
      <span class="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white border border-slate-200 text-slate-500 text-sm">
        ↑
      </span>
      <div class="space-y-1">
        <p class="text-sm font-medium text-slate-800">
          Drag & drop or click to upload
        </p>
        <p class="text-xs text-slate-500">
          Image of the ingredient list. OCR is simulated for now.
        </p>
        <p v-if="fileName" class="text-xs text-slate-600 truncate">
          Selected: <span class="font-medium">{{ fileName }}</span>
        </p>
      </div>
      <input
        id="label-upload"
        name="label-upload"
        type="file"
        accept="image/*"
        class="sr-only"
        aria-label="Upload product label image"
        @change="handleChange"
      />
    </label>
  </div>
</template>

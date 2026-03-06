<script setup lang="ts">
import { ref, computed } from 'vue'

const ingredientsInput = ref('')
const allergensInput = ref('')
const ocrText = ref('')
const uploadedFileName = ref('')
const isChecking = ref(false)
const result = ref<{ status: 'warning' | 'safe'; matches: string[] } | null>(null)

const allergenList = computed(() =>
  allergensInput.value
    .split(',')
    .map((a) => a.trim())
    .filter(Boolean)
)

const allergensRequired = computed(() => allergenList.value.length === 0)

const canSubmit = computed(() => !isChecking.value && !allergensRequired.value)

function handleFileChange(file: File | null) {
  if (!file) {
    uploadedFileName.value = ''
    ocrText.value = ''
    return
  }
  uploadedFileName.value = file.name
  ocrText.value =
    'Mock OCR text from the uploaded label. For example: sugar, milk powder, peanuts, soy lecithin.'
}

function handleCheckProduct(event: Event) {
  event.preventDefault()
  if (!canSubmit.value) return

  const combinedText = [ocrText.value, ingredientsInput.value]
    .filter(Boolean)
    .join(' ')

  isChecking.value = true
  result.value = null

  setTimeout(() => {
    const lowerText = combinedText.toLowerCase()
    const matches = allergenList.value.filter((allergen) =>
      lowerText.includes(allergen.toLowerCase())
    )

    if (matches.length > 0) {
      result.value = { status: 'warning', matches }
    } else {
      result.value = { status: 'safe', matches: [] }
    }

    isChecking.value = false
  }, 1500)
}
</script>

<template>
  <section
    id="hero"
    class="bg-white rounded-lg border border-slate-200 px-6 py-8 md:px-8 md:py-10 max-w-3xl mx-auto"
    aria-labelledby="hero-heading"
  >
    <div class="text-center">
      <h1
        id="hero-heading"
        class="text-2xl md:text-3xl font-semibold tracking-tight text-slate-900"
      >
        Allergy Scanner
      </h1>
      <p class="mt-3 text-sm md:text-base text-slate-600 max-w-2xl mx-auto">
        Upload a product label or paste ingredients to instantly check if it
        contains allergens based on your preferences.
      </p>
    </div>

    <form
      class="mt-8 space-y-6"
      aria-label="Allergy Scanner form"
      @submit="handleCheckProduct"
    >
      <div class="grid gap-6 md:grid-cols-2">
        <UploadArea
          :file-name="uploadedFileName"
          @file-change="handleFileChange"
        />

        <div class="space-y-4">
          <div>
            <label
              for="ingredients"
              class="block text-sm font-medium text-slate-800 mb-1"
            >
              Ingredients (optional)
            </label>
            <textarea
              id="ingredients"
              v-model="ingredientsInput"
              name="ingredients"
              rows="4"
              class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50"
              placeholder="Paste the ingredient list here..."
            />
            <p class="mt-1 text-xs text-slate-500">
              Combined with any text extracted from your uploaded label.
            </p>
          </div>
        </div>
      </div>

      <div class="space-y-3">
        <div>
          <label
            for="allergens"
            class="block text-sm font-medium text-slate-800 mb-1"
          >
            Your allergens
          </label>
          <textarea
            id="allergens"
            v-model="allergensInput"
            name="allergens"
            rows="2"
            class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50"
            placeholder="e.g. peanuts, gluten, milk, soy"
            aria-describedby="allergens-help"
          />
          <p id="allergens-help" class="mt-1 text-xs text-slate-500">
            Comma separated list. This is used to check your product.
          </p>
        </div>

        <div class="flex items-center justify-between gap-4">
          <div class="text-xs text-slate-500">
            <span class="block">• Upload label or paste ingredients</span>
            <span class="block">• Enter your allergens, then check</span>
          </div>
          <button
            type="submit"
            :disabled="!canSubmit"
            :aria-busy="isChecking"
            :class="[
              'inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 transition-colors',
              !canSubmit ? 'opacity-60 cursor-not-allowed' : ''
            ]"
          >
            {{ isChecking ? 'Checking...' : 'Check Product' }}
          </button>
        </div>
      </div>

      <ResultBox
        v-if="result"
        :status="result.status"
        :matches="result.matches"
      />
    </form>
  </section>
</template>

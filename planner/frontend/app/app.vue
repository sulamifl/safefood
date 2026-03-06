<script setup lang="ts">
useHead({
  title: 'Allergy Scanner — Check products for allergens',
  meta: [
    {
      name: 'description',
      content:
        'Upload a product label or paste ingredients to instantly check if it contains allergens based on your preferences.'
    }
  ],
  link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }]
})
</script>

<template>
  <div class="min-h-screen font-sans bg-slate-50 text-slate-900">
    <AppHeader />
    <main class="flex-1 flex items-center justify-center px-4 py-12">
      <HeroSection />
    </main>
    <AppFooter />
  </div>
</template>

<style>
html {
  scroll-behavior: smooth;
}
</style>

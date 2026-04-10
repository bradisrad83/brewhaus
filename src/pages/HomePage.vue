<template>
  <AppContainer>
    <h1>Brewhaus</h1>

    <div v-if="loading">Loading...</div>
    <div v-else-if="error">Error loading breweries</div>

    <div v-else>
      <BreweryCard v-for="brewery in breweries" :key="brewery.id" :brewery="brewery" />
    </div>
  </AppContainer>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import AppContainer from '../components/AppContainer.vue'
import { getBreweries } from '../services/breweryService'
import type { Brewery } from '../types/brewery'
import BreweryCard from '../components/BreweryCard.vue'

const breweries = ref<Brewery[]>([])
const loading = ref(false)
const error = ref(false)

onMounted(async () => {
  loading.value = true
  error.value = false

  try {
    breweries.value = await getBreweries({ page: 1, per_page: 10 })
  } catch (e) {
    error.value = true
  } finally {
    loading.value = false
  }
})
</script>
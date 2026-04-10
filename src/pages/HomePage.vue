<template>
  <AppContainer>
    <h1>Brewhaus</h1>

    <input
      v-model="searchQuery"
      type="text"
      placeholder="Search breweries..."
      class="search-input"
    />

    <div v-if="loading">Loading...</div>
    <div v-else-if="error">Error loading breweries</div>

    <div v-else>
      <BreweryCard v-for="brewery in breweries" :key="brewery.id" :brewery="brewery" />
    </div>
  </AppContainer>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue' // added watch
import AppContainer from '../components/AppContainer.vue'
import { getBreweries, searchBreweries } from '../services/breweryService'
import type { Brewery } from '../types/brewery'
import BreweryCard from '../components/BreweryCard.vue'

const breweries = ref<Brewery[]>([])
const loading = ref(false)
const error = ref(false)
const searchQuery = ref('') // added: bound to the search input

// Tracks the latest in-flight request; stale responses are ignored
let requestId = 0

// Extracted into a named function so both onMounted and the watcher can call it
const fetchBreweries = async (query: string) => {
  const currentId = ++requestId

  loading.value = true
  error.value = false

  try {
    // Use dedicated search endpoint when there's a query, list endpoint for initial load
    const result = query
      ? await searchBreweries(query)
      : await getBreweries({ page: 1, per_page: 10 })
    if (currentId === requestId) breweries.value = result // ignore stale responses
  } catch {
    if (currentId === requestId) error.value = true
  } finally {
    if (currentId === requestId) loading.value = false
  }
}

onMounted(() => fetchBreweries(''))

// Debounce: only fires the API call 350ms after the user stops typing
let debounceTimer: ReturnType<typeof setTimeout>

watch(searchQuery, (query) => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => fetchBreweries(query), 350)
})
</script>

<style scoped>
.search-input {
  width: 100%;
  padding: 8px 12px;
  margin-bottom: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  box-sizing: border-box;
}

.search-input:focus {
  outline: none;
  border-color: #2563eb;
}
</style>
<template>
  <AppContainer>
    <h1>Brewhaus</h1>

    <div class="filters">
      <input v-model="filterName" type="text" placeholder="Name" class="filter-input" />
      <input v-model="filterCity" type="text" placeholder="City" class="filter-input" />
      <input v-model="filterState" type="text" placeholder="State" class="filter-input" />
      <select v-model="selectedType" class="type-select">
        <option value="">All Types</option>
        <option value="micro">Micro</option>
        <option value="nano">Nano</option>
        <option value="regional">Regional</option>
        <option value="brewpub">Brewpub</option>
        <option value="large">Large</option>
        <option value="planning">Planning</option>
        <option value="bar">Bar</option>
        <option value="contract">Contract</option>
        <option value="proprietor">Proprietor</option>
        <option value="closed">Closed</option>
      </select>
    </div>

    <div v-if="loading" class="state-message">Loading breweries...</div>
    <div v-else-if="error" class="state-message error">Error loading breweries.</div>

    <template v-else>
      <div v-if="breweries.length" class="brewery-grid">
        <BreweryCard
          v-for="brewery in breweries"
          :key="brewery.id"
          :brewery="brewery"
        />
      </div>

      <div v-else class="state-message">
        No breweries found.
      </div>

      <div v-if="loadingMore" class="state-message loading-more">
        Loading more breweries...
      </div>

      <div
        v-if="hasMore && breweries.length"
        ref="loadMoreTrigger"
        class="load-more-trigger"
      ></div>
    </template>
  </AppContainer>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, onBeforeUnmount } from 'vue'
import AppContainer from '../components/AppContainer.vue'
import BreweryCard from '../components/BreweryCard.vue'
import { getBreweries } from '../services/breweryService'
import type { Brewery } from '../types/brewery'

const breweries = ref<Brewery[]>([])
const loading = ref(false)
const loadingMore = ref(false)
const error = ref(false)
const filterName = ref('')
const filterCity = ref('')
const filterState = ref('')
const selectedType = ref('')
const page = ref(1)
const perPage = 10
const hasMore = ref(true)
const loadMoreTrigger = ref<HTMLElement | null>(null)

let debounceTimer: ReturnType<typeof setTimeout> | null = null
let observer: IntersectionObserver | null = null
let requestId = 0

const fetchBreweries = async (reset = false) => {
  if ((!reset && loadingMore.value) || loading.value) return
  if (!reset && !hasMore.value) return

  const currentId = ++requestId

  if (reset) {
    loading.value = true
    error.value = false
  } else {
    loadingMore.value = true
  }

  try {
    const results = await getBreweries({
      page: page.value,
      per_page: perPage,
      by_name: filterName.value.trim() || undefined,
      by_city: filterCity.value.trim() || undefined,
      by_state: filterState.value.trim() || undefined,
      by_type: selectedType.value || undefined,
    })

    if (currentId !== requestId) return

    if (reset) {
      breweries.value = results
    } else {
      breweries.value = [...breweries.value, ...results]
    }

    hasMore.value = results.length === perPage
  } catch {
    if (currentId === requestId) {
      error.value = true
    }
  } finally {
    if (currentId === requestId) {
      loading.value = false
      loadingMore.value = false
    }
  }
}

const resetAndFetch = async () => {
  page.value = 1
  hasMore.value = true
  await fetchBreweries(true)
}

const setupObserver = () => {
  if (observer) observer.disconnect()

  observer = new IntersectionObserver(
    async (entries) => {
      const entry = entries[0]
      if (!entry?.isIntersecting) return
      if (loading.value || loadingMore.value || !hasMore.value) return
      page.value += 1
      await fetchBreweries()
    },
    { root: null, rootMargin: '200px', threshold: 0 }
  )

  if (loadMoreTrigger.value) {
    observer.observe(loadMoreTrigger.value)
  }
}

const debouncedResetAndFetch = () => {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(async () => {
    await resetAndFetch()
    setupObserver()
  }, 350)
}

onMounted(async () => {
  await resetAndFetch()
  setupObserver()
})

watch([filterName, filterCity, filterState], debouncedResetAndFetch)

watch(selectedType, async () => {
  await resetAndFetch()
  setupObserver()
})

onBeforeUnmount(() => {
  if (debounceTimer) clearTimeout(debounceTimer)
  if (observer) observer.disconnect()
})
</script>

<style scoped>
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.filter-input {
  flex: 1;
  min-width: 140px;
  padding: 8px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  box-sizing: border-box;
}

.filter-input:focus {
  outline: none;
  border-color: #2563eb;
}

.type-select {
  padding: 8px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  background: white;
  cursor: pointer;
}

.type-select:focus {
  outline: none;
  border-color: #2563eb;
}

.brewery-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

@media (min-width: 640px) {
  .brewery-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .brewery-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

.state-message {
  margin-top: 16px;
  color: #6b7280;
}

.state-message.error {
  color: #dc2626;
}

.loading-more {
  text-align: center;
  padding: 16px 0;
}

.load-more-trigger {
  height: 1px;
}
</style>

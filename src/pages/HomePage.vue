<template>
  <AppContainer>
    <div class="filters">
      <input v-model="filterName" type="text" placeholder="Name" class="filter-input" />
      <input v-model="filterCity" type="text" placeholder="City" class="filter-input" />
      <input v-model="filterState" type="text" placeholder="State" class="filter-input" />
      <label class="visually-hidden" for="type-select">Brewery type</label>
      <select id="type-select" v-model="selectedType" class="type-select">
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
      <button class="near-me-btn" :disabled="locating" @click="nearMe">
        <span v-if="locating" class="btn-spinner"></span>
        {{ locating ? 'Locating…' : '📍 Near Me' }}
      </button>
    </div>

    <!-- Active filter chips -->
    <div v-if="hasActiveFilters" class="chip-bar">
      <span v-if="filterName" class="chip" @click="filterName = ''">
        Name: {{ filterName }} ✕
      </span>
      <span v-if="filterCity" class="chip" @click="filterCity = ''">
        City: {{ filterCity }} ✕
      </span>
      <span v-if="filterState" class="chip" @click="filterState = ''">
        State: {{ filterState }} ✕
      </span>
      <span v-if="selectedType" class="chip" @click="selectedType = ''">
        Type: {{ selectedType }} ✕
      </span>
      <span v-if="nearMeActive" class="chip" @click="clearNearMe">
        Near Me ✕
      </span>
      <span v-if="showFavoritesOnly" class="chip chip--amber" @click="showFavoritesOnly = false">
        Favorites ✕
      </span>
      <button class="clear-all-btn" @click="clearAll">Clear all</button>
    </div>

    <!-- Favorites toggle -->
    <div class="secondary-bar">
      <button
        class="fav-toggle"
        :class="{ 'fav-toggle--active': showFavoritesOnly }"
        @click="showFavoritesOnly = !showFavoritesOnly"
      >
        ♥ Favorites
      </button>
    </div>

    <LoadingSpinner v-if="loading" />
    <ErrorState
      v-else-if="error"
      message="Failed to load breweries."
      :on-retry="() => { resetAndFetch(); setupObserver() }"
    />

    <template v-else>
      <div v-if="displayedBreweries.length" class="brewery-grid">
        <BreweryCard
          v-for="brewery in displayedBreweries"
          :key="brewery.id"
          :brewery="brewery"
        />
      </div>

      <EmptyState v-else />

      <div v-if="loadingMore" class="loading-more">
        <div class="inline-spinner"></div>
      </div>

      <div
        v-if="hasMore && breweries.length && !showFavoritesOnly"
        ref="loadMoreTrigger"
        class="load-more-trigger"
      ></div>
    </template>
  </AppContainer>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppContainer from '../components/AppContainer.vue'
import BreweryCard from '../components/BreweryCard.vue'
import LoadingSpinner from '../components/LoadingSpinner.vue'
import ErrorState from '../components/ErrorState.vue'
import EmptyState from '../components/EmptyState.vue'
import { getBreweries } from '../services/breweryService'
import { useFavoritesStore } from '../stores/favorites'
import { useToastStore } from '../stores/toast'
import type { Brewery } from '../types/brewery'

const route = useRoute()
const router = useRouter()
const favoritesStore = useFavoritesStore()
const toastStore = useToastStore()

const q = route.query

const breweries = ref<Brewery[]>([])
const loading = ref(false)
const loadingMore = ref(false)
const error = ref(false)
const filterName = ref((q.name as string) || '')
const filterCity = ref((q.city as string) || '')
const filterState = ref((q.state as string) || '')
const selectedType = ref((q.type as string) || '')
const page = ref(1)
const perPage = 10
const hasMore = ref(true)
const loadMoreTrigger = ref<HTMLElement | null>(null)
const showFavoritesOnly = ref(q.favorites === '1')
const locating = ref(false)
const nearMeActive = ref(false)
const nearMeCoords = ref<string | null>(null)

const syncUrl = () => {
  const query: Record<string, string> = {}
  if (filterName.value) query.name = filterName.value
  if (filterCity.value) query.city = filterCity.value
  if (filterState.value) query.state = filterState.value
  if (selectedType.value) query.type = selectedType.value
  if (showFavoritesOnly.value) query.favorites = '1'
  router.replace({ query })
}

let debounceTimer: ReturnType<typeof setTimeout> | null = null
let observer: IntersectionObserver | null = null
let requestId = 0

const hasActiveFilters = computed(() =>
  !!filterName.value || !!filterCity.value || !!filterState.value ||
  !!selectedType.value || nearMeActive.value || showFavoritesOnly.value
)

const displayedBreweries = computed(() =>
  showFavoritesOnly.value
    ? breweries.value.filter(b => favoritesStore.isFavorite(b.id))
    : breweries.value
)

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
      by_dist: nearMeCoords.value ?? undefined,
    })

    if (currentId !== requestId) return

    if (reset) {
      breweries.value = results
    } else {
      breweries.value = [...breweries.value, ...results]
    }

    hasMore.value = results.length === perPage
  } catch {
    if (currentId === requestId) error.value = true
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

  if (loadMoreTrigger.value) observer.observe(loadMoreTrigger.value)
}

const debouncedResetAndFetch = () => {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(async () => {
    syncUrl()
    await resetAndFetch()
    setupObserver()
  }, 350)
}

const nearMe = () => {
  if (!navigator.geolocation) {
    toastStore.add('Geolocation is not supported by your browser.', 'error')
    return
  }

  locating.value = true
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      nearMeCoords.value = `${pos.coords.latitude},${pos.coords.longitude}`
      nearMeActive.value = true
      locating.value = false
      await resetAndFetch()
      setupObserver()
    },
    () => {
      locating.value = false
      toastStore.add('Location access denied.', 'error')
    }
  )
}

const clearNearMe = () => {
  nearMeActive.value = false
  nearMeCoords.value = null
  resetAndFetch()
  setupObserver()
}

const clearAll = () => {
  filterName.value = ''
  filterCity.value = ''
  filterState.value = ''
  selectedType.value = ''
  showFavoritesOnly.value = false
  nearMeActive.value = false
  nearMeCoords.value = null
}

onMounted(async () => {
  document.title = 'Brewhaus — Discover Great Beer'
  await resetAndFetch()
  setupObserver()
})

watch([filterName, filterCity, filterState], debouncedResetAndFetch)

watch(selectedType, async () => {
  syncUrl()
  await resetAndFetch()
  setupObserver()
})

watch(showFavoritesOnly, syncUrl)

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
  margin-bottom: 8px;
}

.filter-input {
  flex: 1;
  min-width: 140px;
  padding: 8px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  font-size: 14px;
}

.filter-input:focus {
  outline: none;
  border-color: var(--color-amber);
}

.type-select {
  padding: 8px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  font-size: 14px;
  background: white;
  cursor: pointer;
}

.type-select:focus {
  outline: none;
  border-color: var(--color-amber);
}

.near-me-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border: 1px solid var(--color-amber);
  border-radius: var(--radius);
  background: white;
  color: var(--color-amber);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
  white-space: nowrap;
}

.near-me-btn:hover:not(:disabled) {
  background: var(--color-amber);
  color: white;
}

.near-me-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-spinner {
  width: 14px;
  height: 14px;
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  flex-shrink: 0;
}

/* Chip bar */
.chip-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--color-amber-light);
  color: #92400e;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s;
}

.chip:hover {
  background: #fde68a;
}

.chip--amber {
  background: var(--color-amber);
  color: white;
}

.chip--amber:hover {
  background: #b45309;
}

.clear-all-btn {
  padding: 4px 10px;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: white;
  color: var(--color-stone);
  font-size: 13px;
  cursor: pointer;
  transition: background 0.15s;
}

.clear-all-btn:hover {
  background: #f3f4f6;
}

/* Secondary bar */
.secondary-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.fav-toggle {
  padding: 6px 14px;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: white;
  color: var(--color-stone);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
}

.fav-toggle--active {
  background: var(--color-error);
  border-color: var(--color-error);
  color: white;
}

.fav-toggle:hover:not(.fav-toggle--active) {
  border-color: var(--color-error);
  color: var(--color-error);
}

/* Grid */
.brewery-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

@media (min-width: 640px) {
  .brewery-grid { grid-template-columns: repeat(2, 1fr); }
}

@media (min-width: 1024px) {
  .brewery-grid { grid-template-columns: repeat(3, 1fr); }
}

/* Loading more */
.loading-more {
  display: flex;
  justify-content: center;
  padding: 24px 0;
}

.inline-spinner {
  width: 24px;
  height: 24px;
  border: 2px solid var(--color-border);
  border-top-color: var(--color-amber);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

.load-more-trigger {
  height: 1px;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>

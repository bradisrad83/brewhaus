<template>
  <AppContainer>
    <button class="back-btn" @click="router.push('/')">← Back</button>

    <LoadingSpinner v-if="loading" />

    <ErrorState
      v-else-if="error"
      :message="error"
      :on-retry="load"
    />

    <div v-else-if="brewery" class="detail">
      <div class="detail-header">
        <div>
          <h1 class="detail-name">{{ brewery.name }}</h1>
          <TypeBadge :type="brewery.brewery_type" />
        </div>
        <div class="detail-actions">
          <button
            class="fav-btn"
            :class="{ 'fav-btn--active': isFav }"
            :aria-label="isFav ? 'Remove from favorites' : 'Add to favorites'"
            @click="favoritesStore.toggle(brewery.id)"
          >
            ♥ {{ isFav ? 'Favorited' : 'Favorite' }}
          </button>
          <button class="share-btn" @click="share">Share ↗</button>
        </div>
      </div>

      <div class="detail-body">
        <!-- Info panel -->
        <dl class="info-panel">
          <template v-if="brewery.address_1 || brewery.city">
            <dt>Address</dt>
            <dd>
              <span v-if="brewery.address_1">{{ brewery.address_1 }}<br /></span>
              <span v-if="brewery.address_2">{{ brewery.address_2 }}<br /></span>
              <span v-if="brewery.address_3">{{ brewery.address_3 }}<br /></span>
              {{ brewery.city }}, {{ brewery.state_province }} {{ brewery.postal_code }}<br />
              {{ brewery.country }}
            </dd>
          </template>

          <template v-if="brewery.phone">
            <dt>Phone</dt>
            <dd>{{ formatPhone(brewery.phone) }}</dd>
          </template>

          <template v-if="brewery.website_url">
            <dt>Website</dt>
            <dd>
              <a :href="brewery.website_url" target="_blank" rel="noopener noreferrer">
                {{ brewery.website_url }}
              </a>
            </dd>
          </template>

          <template v-if="brewery.latitude && brewery.longitude">
            <dt>Coordinates</dt>
            <dd>{{ brewery.latitude }}, {{ brewery.longitude }}</dd>
          </template>
        </dl>

        <!-- Map -->
        <div class="map-panel">
          <MapEmbed
            :lat="brewery.latitude"
            :lng="brewery.longitude"
            :address="fullAddress"
            :name="brewery.name"
          />
        </div>
      </div>
    </div>
  </AppContainer>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppContainer from '../components/AppContainer.vue'
import LoadingSpinner from '../components/LoadingSpinner.vue'
import ErrorState from '../components/ErrorState.vue'
import TypeBadge from '../components/TypeBadge.vue'
import MapEmbed from '../components/MapEmbed.vue'
import { getBreweryById } from '../services/breweryService'
import { useFavoritesStore } from '../stores/favorites'
import { useToastStore } from '../stores/toast'
import type { Brewery } from '../types/brewery'

const route = useRoute()
const router = useRouter()
const favoritesStore = useFavoritesStore()
const toastStore = useToastStore()

const isFav = computed(() => brewery.value ? favoritesStore.isFavorite(brewery.value.id) : false)

const brewery = ref<Brewery | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)

const fullAddress = computed(() => {
  if (!brewery.value) return ''
  const { address_1, city, state_province, postal_code, country } = brewery.value
  return [address_1, city, state_province, postal_code, country].filter(Boolean).join(', ')
})

const formatPhone = (phone: string) => {
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
  }
  return phone
}

const share = async () => {
  try {
    await navigator.clipboard.writeText(window.location.href)
    toastStore.add('Link copied to clipboard!')
  } catch {
    toastStore.add('Could not copy link.', 'error')
  }
}

const load = async () => {
  loading.value = true
  error.value = null
  try {
    brewery.value = await getBreweryById(route.params.id as string)
    document.title = `Brewhaus — ${brewery.value.name}`
  } catch {
    error.value = 'Failed to load brewery. Please try again.'
  } finally {
    loading.value = false
  }
}

onMounted(load)
watch(() => route.params.id, load)
</script>

<style scoped>
.back-btn {
  background: none;
  border: none;
  color: var(--color-stone);
  cursor: pointer;
  font-size: 14px;
  margin-bottom: 20px;
  padding: 0;
}

.back-btn:hover {
  color: #111827;
}

.detail-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}

.detail-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.fav-btn {
  padding: 8px 16px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: white;
  color: var(--color-stone);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
}

.fav-btn:hover:not(.fav-btn--active) {
  border-color: var(--color-error);
  color: var(--color-error);
}

.fav-btn--active {
  background: var(--color-error);
  border-color: var(--color-error);
  color: white;
}

.detail-name {
  margin: 0 0 8px;
  font-size: 26px;
}

.share-btn {
  flex-shrink: 0;
  padding: 8px 16px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: white;
  color: var(--color-stone);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 0.15s, color 0.15s;
  white-space: nowrap;
}

.share-btn:hover {
  border-color: var(--color-amber);
  color: var(--color-amber);
}

.detail-body {
  display: grid;
  grid-template-columns: 1fr;
  gap: 32px;
}

@media (min-width: 768px) {
  .detail-body {
    grid-template-columns: 3fr 2fr;
    align-items: start;
  }
}

/* Info panel */
.info-panel {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 10px 24px;
  margin: 0;
}

dt {
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-stone);
  padding-top: 2px;
  white-space: nowrap;
}

dd {
  margin: 0;
  font-size: 15px;
  line-height: 1.6;
  color: #1f2937;
}

dd a {
  color: #2563eb;
  word-break: break-all;
}

dd a:hover {
  text-decoration: underline;
}

/* Map panel */
.map-panel {
  border-radius: var(--radius-lg);
  overflow: hidden;
  min-height: 260px;
  background: #f3f4f6;
}
</style>

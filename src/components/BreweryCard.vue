<template>
  <div
    class="card"
    :class="`card--${brewery.brewery_type}`"
    tabindex="0"
    role="button"
    :aria-label="`View details for ${brewery.name}`"
    @click="goToDetail"
    @keydown.enter="goToDetail"
  >
    <div class="card-band"></div>

    <div class="card-body">
      <div class="card-header">
        <h2 class="card-name">{{ brewery.name }}</h2>
        <button
          class="heart-btn"
          :class="{ 'heart-btn--active': isFav }"
          :aria-label="isFav ? 'Remove from favorites' : 'Add to favorites'"
          @click.stop="favoritesStore.toggle(brewery.id)"
        >
          ♥
        </button>
      </div>

      <p class="card-location">{{ brewery.city }}, {{ brewery.state_province }}</p>

      <p v-if="brewery.address_1" class="card-address">{{ brewery.address_1 }}</p>

      <div class="card-footer">
        <TypeBadge :type="brewery.brewery_type" />
        <a
          v-if="brewery.website_url"
          :href="brewery.website_url"
          target="_blank"
          rel="noopener noreferrer"
          class="website-link"
          @click.stop
        >
          Visit website ↗
        </a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import type { Brewery } from '../types/brewery'
import TypeBadge from './TypeBadge.vue'
import { useFavoritesStore } from '../stores/favorites'

const props = defineProps<{ brewery: Brewery }>()

const router = useRouter()
const favoritesStore = useFavoritesStore()
const isFav = computed(() => favoritesStore.isFavorite(props.brewery.id))

const goToDetail = () => {
  router.push(`/brewery/${props.brewery.id}`)
}
</script>

<style scoped>
.card {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  margin-bottom: 0;
  cursor: pointer;
  overflow: hidden;
  transition: box-shadow 0.2s ease, transform 0.2s ease;
}

.card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.card-band {
  height: 6px;
  background: var(--color-stone);
}

.card--micro .card-band      { background: #d97706; }
.card--nano .card-band       { background: #f59e0b; }
.card--brewpub .card-band    { background: #ea580c; }
.card--regional .card-band   { background: #ca8a04; }
.card--large .card-band      { background: #dc2626; }
.card--planning .card-band   { background: #7c3aed; }
.card--contract .card-band   { background: #0284c7; }
.card--proprietor .card-band { background: #059669; }
.card--closed .card-band     { background: #6b7280; }
.card--bar .card-band        { background: #9333ea; }

.card-body {
  padding: 16px;
}

.card-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.card-name {
  margin: 0 0 4px;
  font-size: 17px;
  font-weight: 600;
  color: #1f2937;
}

.heart-btn {
  flex-shrink: 0;
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #9ca3af;
  padding: 0 4px;
  line-height: 1;
  transition: color 0.15s, transform 0.15s;
}

.heart-btn--active {
  color: var(--color-error);
}

.heart-btn:hover {
  transform: scale(1.2);
  color: var(--color-error);
}

.card-location {
  margin: 0 0 4px;
  font-size: 14px;
  color: var(--color-stone);
}

.card-address {
  margin: 0 0 12px;
  font-size: 13px;
  color: var(--color-stone);
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 12px;
}

.website-link {
  font-size: 13px;
  color: #2563eb;
  text-decoration: none;
  font-weight: 500;
}

.website-link:hover {
  text-decoration: underline;
}
</style>

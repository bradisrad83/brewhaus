<template>
  <div class="card" @click="goToDetail">
    <h2>{{ brewery.name }}</h2>
    <p>{{ brewery.city }}, {{ brewery.state }}</p>
    <span class="type">{{ brewery.brewery_type }}</span>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import type { Brewery } from '../types/brewery'

const props = defineProps<{
  brewery: Brewery
}>()

const router = useRouter()

const goToDetail = () => {
  router.push(`/brewery/${props.brewery.id}`)
}
</script>

<style scoped>
.card {
  border: 1px solid #e5e7eb;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.card:hover {
  background: #e6e6e6;
}

.type {
  font-size: 12px;
  color: #6b7280;
}
</style>
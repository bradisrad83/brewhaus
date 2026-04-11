<template>
  <nav class="navbar">
    <button class="navbar-brand" @click="goHome">Brewhaus</button>
    <button class="lucky-btn" :disabled="loading" @click="feelingLucky">
      <span v-if="loading" class="btn-spinner"></span>
      {{ loading ? 'Finding one…' : 'Feeling Lucky?' }}
    </button>
  </nav>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { getRandomBrewery } from '../services/breweryService'
import { useToastStore } from '../stores/toast'

const router = useRouter()
const route = useRoute()
const toastStore = useToastStore()
const loading = ref(false)

const goHome = () => {
  if (route.path === '/') return
  router.back()
}

const feelingLucky = async () => {
  loading.value = true
  try {
    const brewery = await getRandomBrewery()
    router.push(`/brewery/${brewery.id}`)
  } catch {
    toastStore.add('Could not fetch a random brewery.', 'error')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.navbar {
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 56px;
  background: var(--color-amber);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.navbar-brand {
  font-size: 20px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 0.5px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
}

.lucky-btn {
  padding: 8px 16px;
  border: 2px solid #fff;
  border-radius: var(--radius);
  background: transparent;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}

.lucky-btn:hover:not(:disabled) {
  background: #fff;
  color: var(--color-amber);
}

.lucky-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-spinner {
  display: inline-block;
  width: 13px;
  height: 13px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  vertical-align: middle;
  margin-right: 4px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>

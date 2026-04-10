<template>
  <AppContainer>
    <button class="back-btn" @click="router.push('/')">← Back</button>

    <div v-if="loading" class="state-msg">Loading...</div>

    <div v-else-if="error" class="state-msg error">{{ error }}</div>

    <div v-else-if="brewery" class="detail">
      <h1>{{ brewery.name }}</h1>
      <span class="type">{{ brewery.brewery_type }}</span>

      <section class="info">
        <h2>Address</h2>
        <p>
          <template v-if="brewery.street">{{ brewery.street }}<br /></template>
          {{ brewery.city }}, {{ brewery.state }} {{ brewery.postal_code }}
        </p>
      </section>

      <section v-if="brewery.phone" class="info">
        <h2>Phone</h2>
        <p>{{ formatPhone(brewery.phone) }}</p>
      </section>

      <section v-if="brewery.website_url" class="info">
        <h2>Website</h2>
        <a :href="brewery.website_url" target="_blank" rel="noopener noreferrer">
          {{ brewery.website_url }}
        </a>
      </section>
    </div>
  </AppContainer>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppContainer from '../components/AppContainer.vue'
import { getBreweryById } from '../services/breweryService'
import type { Brewery } from '../types/brewery'

const route = useRoute()
const router = useRouter()

const brewery = ref<Brewery | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)

const formatPhone = (phone: string) => {
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
  }
  return phone
}

onMounted(async () => {
  try {
    const id = route.params.id as string
    brewery.value = await getBreweryById(id)
  } catch {
    error.value = 'Failed to load brewery. Please try again.'
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.back-btn {
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  font-size: 14px;
  margin-bottom: 20px;
  padding: 0;
}

.back-btn:hover {
  color: #111827;
}

.state-msg {
  color: #6b7280;
  margin-top: 24px;
}

.state-msg.error {
  color: #dc2626;
}

.detail h1 {
  margin: 0 0 6px;
}

.type {
  font-size: 12px;
  color: #6b7280;
  text-transform: capitalize;
}

.info {
  margin-top: 20px;
}

.info h2 {
  font-size: 14px;
  color: #6b7280;
  margin: 0 0 4px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.info p,
.info a {
  margin: 0;
  font-size: 15px;
  line-height: 1.5;
}

.info a {
  color: #2563eb;
  word-break: break-all;
}

.info a:hover {
  text-decoration: underline;
}
</style>

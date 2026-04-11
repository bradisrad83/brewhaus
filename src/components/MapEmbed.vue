<template>
  <div class="map-wrap">
    <iframe
      v-if="embedSrc"
      class="map-frame"
      referrerpolicy="no-referrer-when-downgrade"
      :src="embedSrc"
      allowfullscreen
      loading="lazy"
      :title="`Map showing location of ${name}`"
    ></iframe>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  lat?: number | null
  lng?: number | null
  address?: string
  name: string
}>()

const embedSrc = computed(() => {
  if (props.lat && props.lng) {
    return `https://maps.google.com/maps?q=${props.lat},${props.lng}&z=15&output=embed`
  }
  if (props.address) {
    return `https://maps.google.com/maps?q=${encodeURIComponent(props.address)}&output=embed`
  }
  return null
})
</script>

<style scoped>
.map-wrap {
  width: 100%;
  height: 100%;
  min-height: 260px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.map-frame {
  width: 100%;
  height: 100%;
  min-height: 260px;
  border: none;
  border-radius: var(--radius-lg);
}

.map-link {
  font-size: 15px;
  color: #2563eb;
  font-weight: 500;
}

.map-link:hover {
  text-decoration: underline;
}
</style>

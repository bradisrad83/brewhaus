<template>
  <div class="map-wrap">
    <iframe
      v-if="lat && lng"
      class="map-frame"
      referrerpolicy="no-referrer-when-downgrade"
      :src="`https://maps.google.com/maps?q=${lat},${lng}&z=15&output=embed`"
      allowfullscreen
      loading="lazy"
      :title="`Map showing location of ${name}`"
    ></iframe>

    <a
      v-else-if="address"
      class="map-link"
      :href="`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`"
      target="_blank"
      rel="noopener noreferrer"
    >
      📍 View on Google Maps
    </a>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  lat?: number | null
  lng?: number | null
  address?: string
  name: string
}>()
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

<template>
  <div class="error-state">
    <span class="error-icon">⚠️</span>
    <p class="error-message">{{ message }}</p>
    <button class="retry-btn" @click="onRetry">Try again</button>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  message: string
  onRetry: () => void
}>()
</script>

<style scoped>
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48px 0;
  gap: 12px;
  color: var(--color-error);
}

.error-icon {
  font-size: 32px;
}

.error-message {
  margin: 0;
  font-size: 15px;
}

.retry-btn {
  padding: 8px 20px;
  border: 1px solid var(--color-error);
  border-radius: var(--radius);
  background: transparent;
  color: var(--color-error);
  font-size: 14px;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}

.retry-btn:hover {
  background: var(--color-error);
  color: #fff;
}
</style>

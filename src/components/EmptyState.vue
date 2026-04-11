<template>
  <div class="empty-state">
    <span class="empty-icon">🍺</span>
    <p>No breweries found. Try adjusting your search.</p>
  </div>
</template>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48px 0;
  gap: 12px;
  color: var(--color-stone);
  font-size: 15px;
}

.empty-icon {
  font-size: 36px;
}
</style>

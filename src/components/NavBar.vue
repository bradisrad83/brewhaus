<template>
  <nav class="navbar">
    <span class="navbar-brand">Brewhaus</span>
    <button class="lucky-btn" disabled>Feeling Lucky?</button>
  </nav>
</template>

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
</style>

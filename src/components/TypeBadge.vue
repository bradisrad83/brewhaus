<template>
  <span class="type-badge" :class="`type-badge--${type}`">
    {{ type }}
  </span>
</template>

<script setup lang="ts">
defineProps<{ type: string }>()
</script>

<style scoped>
.type-badge {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  text-transform: capitalize;
  background: var(--color-stone);
  color: #fff;
}

.type-badge--micro      { background: #d97706; }
.type-badge--nano       { background: #f59e0b; color: #1f2937; }
.type-badge--brewpub    { background: #ea580c; }
.type-badge--regional   { background: #ca8a04; color: #1f2937; }
.type-badge--large      { background: #dc2626; }
.type-badge--planning   { background: #7c3aed; }
.type-badge--contract   { background: #0284c7; }
.type-badge--proprietor { background: #059669; }
.type-badge--closed     { background: #6b7280; }
.type-badge--bar        { background: #9333ea; }
</style>

<template>
  <NavBar />
  <router-view />
  <ToastStack />
</template>

<script setup lang="ts">
import NavBar from './components/NavBar.vue'
import ToastStack from './components/ToastStack.vue'
</script>
import { defineStore } from 'pinia'
import { ref } from 'vue'

const STORAGE_KEY = 'brewhaus_favorites'

export const useFavoritesStore = defineStore('favorites', () => {
  const ids = ref<Set<string>>(new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')))

  const toggle = (id: string) => {
    if (ids.value.has(id)) {
      ids.value.delete(id)
    } else {
      ids.value.add(id)
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids.value]))
  }

  const isFavorite = (id: string): boolean => ids.value.has(id)

  return { ids, toggle, isFavorite }
})

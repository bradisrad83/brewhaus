import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '../pages/HomePage.vue'
import BreweryDetailPage from '../pages/BreweryDetailPage.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomePage,
    },
    {
      path: '/brewery/:id',
      name: 'brewery-detail',
      component: BreweryDetailPage,
      props: true,
    },
  ],
})

export default router
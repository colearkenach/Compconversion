import { createRouter, createWebHistory } from 'vue-router'

export default createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', name: 'home', component: () => import('./views/HomeView.vue') },
    { path: '/characters', name: 'roster', component: () => import('./views/RosterView.vue') },
    {
      path: '/characters/:id/build',
      name: 'builder',
      component: () => import('./views/BuilderView.vue'),
      props: true,
    },
    {
      path: '/characters/:id',
      name: 'sheet',
      component: () => import('./views/SheetView.vue'),
      props: true,
    },
    {
      path: '/compendium/:section?',
      name: 'compendium',
      component: () => import('./views/CompendiumView.vue'),
      props: true,
    },
    { path: '/dice', name: 'dice', component: () => import('./views/DiceView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

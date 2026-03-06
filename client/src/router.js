import { createRouter, createWebHistory } from 'vue-router'
import Home from './views/Home.vue'
import Notes from './views/Notes.vue'
import Files from './views/Files.vue'

const routes = [
  { path: '/', component: Home },
  { path: '/notes', component: Notes },
  { path: '/files', component: Files }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router

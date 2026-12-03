import { createRouter, createWebHistory } from 'vue-router'
import StartView from '../views/StartView.vue'
import ValkompassView from '../views/ValkompassView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'Start',
      component: StartView
    },
      {
      path: '/poll/:id',
      name: 'PollView',
      component: () => import('../views/PollView.vue')
    },
    {
      path: '/lobby/:id',
      name: 'LobbyView',
      component: () => import('../views/LobbyView.vue')
    },
    {
      path: '/create/',
      name: 'CreateView',
      component: () => import('../views/CreateView.vue')
    },
    {
      path: '/result/:id',
      name: 'ResultView',
      component: () => import('../views/ResultView.vue')
    },
    {
<<<<<<< HEAD
      path: '/valkompass',
      name: 'ValkompassView',
      component: () => import('../views/ValkompassView.vue')
=======
      path: '/flyttladan',
      name: 'FlyttlådanView',
      component: () => import('../views/FlyttlådanView.vue')
>>>>>>> 889356df65445bee9006ae321fa6f9e2b3772d25
    }
  ]
})

export default router

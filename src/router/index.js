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
      path: '/valkompass',
      name: 'ValkompassView',
      component: () => import('../views/ValkompassView.vue')
    },
    {
      path: '/jamfor',
      name: 'JamforView',
      component: () => import('../views/JamforView.vue')
    },
    {
      path: '/program/:id',
      name: 'ProgramView',
      component: () => import('../views/ProgramView.vue')
    },    
    {
  path: '/admin',
  name: 'admin',
  component: () => import('../views/AdminView.vue')
},

{ path: '/chat', 
  name: 'ChatView', 
  component: () => import('../views/ChatView.vue') 
}

]
})

export default router

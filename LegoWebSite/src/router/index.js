import { createRouter, createWebHistory } from 'vue-router'
import Store from '../components/Store.vue'
import Command from '../components/Command.vue'
import Help from '../components/Help.vue'
import Adminstrator from '../components/Administrator.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: { render:()=>null } // Affiche rien au démarrage dans <router-view />
    },
    { path: '/command', name: 'Command', component: Command, props: true }, 
    { path: '/help', name: 'SAVpage', component: Help}, 
    { path: '/admin/delivery', name: 'AdminDelivery', component: Adminstrator},
  ]
})

export default router
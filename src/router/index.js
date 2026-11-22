import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const routes = [
  //página inicial
  { path: '/', name: 'home', component: HomeView },

  //clientes
  {
    path: '/clientes',
    name: 'clientes',
    component: () => import('../views/ClientesView.vue'),
  },

  //imóveis
  {
    path: '/imoveis',
    name: 'imoveis',
    component: () => import('../views/ImoveisView.vue'),
  },

  //contratos
  {
    path: '/contratos',
    name: 'contratos',
    component: () => import('../views/ContratosView.vue'),
  },

  //pagamentos
  {
    path: '/pagamentos',
    name: 'pagamentos',
    component: () => import('../views/PagamentosView.vue'),
  },
]

const router = createRouter({
  history: createWebHashHistory(process.env.BASE_URL),
  routes,
})

export default router
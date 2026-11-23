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

  // cadastrar cliente novo
  {
    path: '/clientes/novo',
    name: 'cliente-novo',
    component: () => import('../views/ClienteEditView.vue'),
  },

  // editar cliente usando o id
  {
    path: '/clientes/:id',
    name: 'cliente-edit',
    component: () => import('../views/ClienteEditView.vue'),
  },

  //cadastrar imóvel novo
  {
    path: '/imoveis/novo',
    name: 'imovel-novo',
    component: () => import('../views/ImovelEditView.vue'),
  },

  // editar imóvel usando o id
  {
    path: '/imoveis/:id',
    name: 'imovel-edit',
    component: () => import('../views/ImovelEditView.vue'),
  },

  // cadastrar contrato novo
  {
    path: '/contratos/novo',
    name: 'contrato-novo',
    component: () => import('../views/ContratoEditView.vue'),
  },

  // editar contrato usando o id
  {
    path: '/contratos/:id',
    name: 'contrato-edit',
    component: () => import('../views/ContratoEditView.vue'),
  },

  // cadastrar pagamento novo
  {
    path: '/pagamentos/novo',
    name: 'pagamento-novo',
    component: () => import('../views/PagamentoEditView.vue'),
  },

  //editar pagamento usando o id
  {
    path: '/pagamentos/:id',
    name: 'pagamento-edit',
    component: () =>import('../views/PagamentoEditView.vue'),
  },
]

const router = createRouter({
  history: createWebHashHistory(process.env.BASE_URL),
  routes,
})

export default router
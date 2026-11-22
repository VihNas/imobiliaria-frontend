<template>
  <div>
    <!-- barra de cima -->
    <v-app-bar app color="#6B7560" dark density="comfortable">
      <!-- botão hambúrguer -->
      <v-app-bar-nav-icon @click="drawer = !drawer" />

      <!-- marca e título juntos, com proteção contra quebra de linha -->
      <router-link to="/" class="d-flex align-center text-white text-decoration-none">
        <v-icon icon="mdi-office-building-outline" class="mr-2" />
        <span class="text-subtitle-1 text-sm-h6 text-no-wrap">Habita</span>
      </router-link>

      <v-spacer></v-spacer>

      <!-- atalhos: escondidos no celular, aparecem a partir de sm (600px) -->
      <div class="d-none d-sm-flex align-center">
        <v-btn icon="mdi-home-outline" to="/" class="text-white" />
        <v-btn icon="mdi-account-group-outline" to="/clientes" class="text-white" />
        <v-btn icon="mdi-office-building-outline" to="/imoveis" class="text-white" />
        <v-btn icon="mdi-file-document-outline" to="/contratos" class="text-white" />
        <v-btn icon="mdi-currency-usd" to="/pagamentos" class="text-white" />
      </div>
    </v-app-bar>

    <!-- menu lateral pro celular -->
    <v-navigation-drawer v-model="drawer" temporary>
      <v-list density="compact" nav>
        <v-list-item prepend-icon="mdi-home-outline" title="Home" to="/" />
        <v-list-item prepend-icon="mdi-account-group-outline" title="Clientes" to="/clientes" />
        <v-list-item prepend-icon="mdi-office-building-outline" title="Imóveis" to="/imoveis" />
        <v-list-item prepend-icon="mdi-file-document-outline" title="Contratos" to="/contratos" />
        <v-list-item prepend-icon="mdi-currency-usd" title="Pagamentos" to="/pagamentos" />
      </v-list>
    </v-navigation-drawer>
  </div>
</template>

<script>
export default {
  name: 'AppNavbar',

  data() {
    return {
      // o drawer começa fechado
      drawer: false,
    }
  },
}
</script>
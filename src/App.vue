<template>
  <v-app>
    <AppNavbar />

    <v-main>
      <v-container>
        <router-view />
      </v-container>
    </v-main>

    <AppFooter />
  </v-app>
</template>

<script>
import AppNavbar from '@/components/layout/AppNavbar.vue'
import AppFooter from '@/components/layout/AppFooter.vue'

export default {
  name: 'App',
  components: { AppNavbar, AppFooter },
}
</script>
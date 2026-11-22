<template>
  <v-app>

    <AppNavbar />


    <v-main>
      <v-container>
        <router-view />
      </v-container>
    </v-main>
  </v-app>
</template>

<script>

import AppNavbar from '@/components/layout/AppNavbar.vue'

export default {
  name: 'App',
  components: { AppNavbar },
}
</script>

<script setup>
import { ref } from 'vue'

import AppSidebar from '@/components/layout/AppSidebar.vue'
import AppHeader from '@/components/layout/AppHeader.vue'

const sidebarOpen = ref(true)

function toggleSidebar() {
  sidebarOpen.value = !sidebarOpen.value
}
</script>

<template>
  <div class="app-layout">

    <AppSidebar :open="sidebarOpen" />

    <div class="app-container">

      <AppHeader @toggle-sidebar="toggleSidebar" @logout="cerrarSesion"/>

      <main class="app-content">
        <router-view />
      </main>

    </div>

  </div>
</template>

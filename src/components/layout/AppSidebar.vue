<script setup>
import { ref } from 'vue'
import AppHeader from './AppHeader.vue'
import {
  LayoutDashboard,
  Users,
  Globe
} from 'lucide-vue-next'

const sidebarOpen = ref(true)

const menuItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Clientes', path: '/clientes', icon: Users },
  { name: 'Dominios', path: '/dominios', icon: Globe }
]

function toggleSidebar() {
  sidebarOpen.value = !sidebarOpen.value
}
</script>

<template>
  <div class="app-layout">

    <AppSidebar :open="sidebarOpen" />

    <div class="app-container">

      <AppHeader @toggle-sidebar="toggleSidebar" />

      <main class="app-content">
        <router-view />
        <component :is="item.icon" :size="20" />
      </main>

    </div>

  </div>
</template>

<script setup>
import logoGrande from '@/assets/images/logosolunet.png'
import logoPeque from '@/assets/images/iconsolunet.png'

import {
  LayoutDashboard,
  Users,
  Globe,
  Receipt
} from 'lucide-vue-next'


defineProps({
  open: {
    type: Boolean,
    default: true
  }
})

const menuItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Clientes', path: '/clientes', icon: Users },
  { name: 'Dominios', path: '/dominios', icon: Globe },
  { name: 'Facturaciones', path: '/facturaciones', icon: Receipt },\n  { name: 'Renovaciones', path: '/renovaciones', icon: Mail }
]
</script>

<template>
  <aside class="sidebar" :class="{ 'sidebar-collapsed': !open }">
    <div class="sidebar-logo">
      <span class="sidebar-brand">
        <img v-if="open" :src="logoGrande" alt="Dominios Solunet"
          style="width: 180px; height: 40px; object-fit: contain;" />

        <img v-else :src="logoPeque" alt="DS" style="width: 40px; height: 40px; object-fit: contain;" />
      </span>
    </div>

    <nav class="sidebar-menu">
      <router-link v-for="item in menuItems" :key="item.path" :to="item.path" class="sidebar-link"
        :title="!open ? item.name : undefined">
        <component :is="item.icon" :size="20" />

        <span v-if="open">
          {{ item.name }}
        </span>
      </router-link>
    </nav>
  </aside>
</template>

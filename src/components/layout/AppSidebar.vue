
<script setup>
import {
  LayoutDashboard,
  Users,
  Globe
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
  { name: 'Dominios', path: '/dominios', icon: Globe }
]
</script>

<template>
  <aside
    class="sidebar"
    :class="{ 'sidebar-collapsed': !open }"
  >
    <div class="sidebar-logo">
      <span class="sidebar-brand">
        {{ open ? 'Dominios Solunet' : 'DS' }}
      </span>
    </div>

    <nav class="sidebar-menu">
      <router-link
        v-for="item in menuItems"
        :key="item.path"
        :to="item.path"
        class="sidebar-link"
        :title="!open ? item.name : undefined"
      >
        <component :is="item.icon" :size="20" />

        <span v-if="open">
          {{ item.name }}
        </span>
      </router-link>
    </nav>
  </aside>
</template>

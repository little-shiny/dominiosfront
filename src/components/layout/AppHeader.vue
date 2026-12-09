<script setup>
import { Menu, UserCircle } from 'lucide-vue-next'

defineEmits(['toggle-sidebar'])
</script>

<template>
  <header class="app-header">

    <button
      class="header-menu-button"
      type="button"
      aria-label="Mostrar u ocultar menú"
      @click="$emit('toggle-sidebar')"
    >
      <icon name="menu" size="22" />
    </button>

    <div class="header-right">

      <div class="header-user">
        <icon name="user-circle" size="22" />

        <span>Administrador</span>
      </div>

    </div>

  </header>
</template>

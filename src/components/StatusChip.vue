<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: {
    type: String,
    default: ''
  }
})

const color = computed(() => {
  const value = props.status?.toUpperCase()

  const estados = {
    ACTIVO: 'success',
    RENOVADO: 'success',
    COMPLETADO: 'success',

    PENDIENTE: 'warning',
    PENDIENTE_RENOVACION: 'warning',

    RECHAZADO: 'error',
    CANCELADO: 'error',

    INACTIVO: 'secondary'
  }

  return estados[value] || 'secondary'
})
</script>

<template>
  <v-chip
    size="small"
    :color="color"
    variant="tonal"
  >
    {{ status || 'Sin estado' }}
  </v-chip>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: {
    type: [String, Object],
    default: ''
  }
})

const estados = {
  ACTIVO: {
    texto: 'Activo',
    color: 'success'
  },
  AVISO_ENVIADO: {
    texto: 'Aviso enviado',
    color: 'info'
  },
  EXPIRADO_SIN_RESPUESTA: {
    texto: 'Expirado sin respuesta',
    color: 'error'
  },
  BAJA: {
    texto: 'Baja',
    color: 'secondary'
  },
  SIN_RENOVACION: {
    texto: 'Sin renovación',
    color: 'secondary'
  },
  PENDIENTE_RENOVACION: {
    texto: 'Pendiente',
    color: 'warning'
  },
  RENOVADO: {
    texto: 'Renovado',
    color: 'success'
  },
  RECHAZADO: {
    texto: 'Rechazado',
    color: 'error'
  },

  //Estados facturación
  PENDIENTE_FACTURAR: {
    texto: 'Pendiente de facturar',
    color: 'error'
  },
  FACTURADO: {
    texto: 'Facturado',
    color: 'success'
  },

}

const estadoActual = computed(() => {
  const valor = typeof props.status === 'object'
    ? props.status?.name ?? ''
    : props.status

  const clave = valor?.toUpperCase()

  return estados[clave] || {
    texto: clave
      ? clave.replaceAll('_', ' ').toLowerCase()
      : 'Sin estado',
    color: 'secondary'
  }
})
</script>

<template>
  <v-chip
    size="small"
    :color="estadoActual.color"
    variant="tonal"
  >
    {{ estadoActual.texto }}
  </v-chip>
</template>

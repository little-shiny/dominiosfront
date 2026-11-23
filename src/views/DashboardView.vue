<script setup>
import { ref } from 'vue'

const estadisticas = ref([
  {
    titulo: 'Total de dominios',
    valor: 128,
    icono: 'mdi-domain',
    color: 'primary'
  },
  {
    titulo: 'Activos',
    valor: 112,
    icono: 'mdi-check-circle',
    color: 'success'
  },
  {
    titulo: 'Próximos a vencer',
    valor: 12,
    icono: 'mdi-clock-alert',
    color: 'warning'
  },
  {
    titulo: 'Vencidos',
    valor: 4,
    icono: 'mdi-alert-circle',
    color: 'error'
  }
])
</script>

<template>
  <div>
    <h1>Resumen</h1>

    <p class="text-medium-emphasis mb-6">
      Estado general de los dominios
    </p>

    <v-row>
      <v-col
        v-for="estadistica in estadisticas"
        :key="estadistica.titulo"
        cols="12"
        sm="6"
        md="3"
      >
        <v-card class="pa-4">
          <div class="d-flex justify-space-between align-center">

            <div>
              <p class="text-medium-emphasis">
                {{ estadistica.titulo }}
              </p>

              <h2 class="mt-2">
                {{ estadistica.valor }}
              </h2>
            </div>

            <v-icon
              :color="estadistica.color"
              size="36"
            >
              {{ estadistica.icono }}
            </v-icon>

          </div>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

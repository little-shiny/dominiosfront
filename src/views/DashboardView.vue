<script setup>
import { computed, onMounted, ref } from 'vue'
import dashboardService from '@/services/dashboard'

const dashboard = ref(null)
const cargando = ref(false)
const error = ref(null)

const estadisticas = computed(() => {
  if (!dashboard.value) return []

  return [
    { titulo: 'Total de dominios', valor: dashboard.value.totalDominios, icono: 'mdi-domain', color: 'primary' },
    { titulo: 'Activos', valor: dashboard.value.dominiosActivos, icono: 'mdi-check-circle', color: 'success' },
    { titulo: 'Próximos a vencer', valor: dashboard.value.expiranEn30Dias, icono: 'mdi-clock-alert', color: 'warning' },
    { titulo: 'Vencidos', valor: dashboard.value.expirados, icono: 'mdi-alert-circle', color: 'error' },
    { titulo: 'Pendientes de renovación', valor: dashboard.value.pendientesRenovacion, icono: 'mdi-autorenew', color: 'info' },
    { titulo: 'Renovaciones realizadas', valor: dashboard.value.renovacionesRealizadas, icono: 'mdi-check-decagram', color: 'success' },
    { titulo: 'Renovaciones rechazadas', valor: dashboard.value.renovacionesRechazadas, icono: 'mdi-close-circle', color: 'error' }
  ]
})

async function cargarDashboard() {
  cargando.value = true
  error.value = null

  try {
    dashboard.value = await dashboardService.obtenerDashboard()
  } catch (err) {
    console.error('Error al cargar el dashboard:', err)
    error.value = 'No se han podido cargar los datos del dashboard.'
  } finally {
    cargando.value = false
  }
}

onMounted(cargarDashboard)
</script>

<template>
  <div class="page-container">
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h1>Resumen</h1>
        <p class="text-medium-emphasis">Estado general de los dominios</p>
      </div>
      <v-btn icon="mdi-refresh" variant="outlined" aria-label="Actualizar dashboard" :loading="cargando" @click="cargarDashboard" />
    </div>

    <v-alert v-if="error" type="error" class="mb-4" closable @click:close="error = null">
      {{ error }}
    </v-alert>

    <v-row>
      <v-col v-for="estadistica in estadisticas" :key="estadistica.titulo" cols="12" sm="6" md="3">
        <v-card class="pa-4" :loading="cargando && !dashboard">
          <div class="d-flex justify-space-between align-center">
            <div>
              <p class="text-medium-emphasis">{{ estadistica.titulo }}</p>
              <h2 class="mt-2">{{ estadistica.valor ?? 0 }}</h2>
            </div>
            <v-icon :color="estadistica.color" size="36">{{ estadistica.icono }}</v-icon>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-row v-if="dashboard" class="mt-2">
      <v-col cols="12">
        <v-card>
          <v-card-title>Próximas expiraciones</v-card-title>
          <v-table>
            <thead>
              <tr><th>Dominio</th><th>Cliente</th><th>Expira</th><th>Renovación</th></tr>
            </thead>
            <tbody>
              <tr v-for="dominio in dashboard.proximasExpiraciones" :key="dominio.id">
                <td>{{ dominio.nombreDominio }}</td>
                <td>{{ dominio.clienteNombre }}</td>
                <td>{{ dominio.fechaExpiracion }}</td>
                <td>{{ dominio.estadoRenovacion || '—' }}</td>
              </tr>
              <tr v-if="!dashboard.proximasExpiraciones?.length">
                <td colspan="4" class="text-center text-medium-emphasis">No hay dominios próximos a expirar</td>
              </tr>
            </tbody>
          </v-table>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

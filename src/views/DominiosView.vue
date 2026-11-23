<script setup>
import { ref, onMounted } from 'vue'
import dominioService from '../services/dominioService'

const dominios = ref([])
const cargando = ref(false)
const error = ref(null)
const cabeceras = [
  { title: 'Dominio', key: 'nombreDominio' },
  { title: 'Cliente', key: 'clienteNombre' },
  { title: 'Email', key: 'clienteEmail' },
  { title: 'Fecha de expiración', key: 'fechaExpiracion' },
  { title: 'Estado', key: 'estado' },
  { title: 'Renovación', key: 'estadoRenovacion' },
  { title: 'Registrador', key: 'registrador' }
]


async function cargarDominios() {
  cargando.value = true
  error.value = null

  try {
    dominios.value = await dominioService.obtenerTodos()
  } catch (err) {
    console.error('Error al cargar dominios:', err)
    error.value = 'No se han podido cargar los dominios.'
  } finally {
    cargando.value = false
  }
}

onMounted(() => {
  cargarDominios()
})
</script>

<template>
  <div class="page-container">

    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h1>Dominios</h1>
        <p class="text-medium-emphasis">
          Gestión de los dominios registrados
        </p>
      </div>

      <v-btn
        color="primary"
        prepend-icon="mdi-refresh"
        @click="cargarDominios"
      >
        Actualizar
      </v-btn>
    </div>

    <v-card>
      <v-card-title>
        Listado de dominios
      </v-card-title>

      <v-alert
        v-if="error"
        type="error"
        class="ma-4"
      >
        {{ error }}
      </v-alert>

      <v-data-table
        :headers="cabeceras"
        :items="dominios"
        :loading="cargando"
        item-value="id"
        no-data-text="No hay dominios disponibles"
      >

        <template #item.estado="{ item }">
          <v-chip
            size="small"
            color="success"
            v-if="item.estado === 'ACTIVO'"
          >
            {{ item.estado }}
          </v-chip>

          <v-chip
            size="small"
            color="error"
            v-else
          >
            {{ item.estado }}
          </v-chip>
        </template>

        <template #item.puedeRenovar="{ item }">
          <v-chip
            size="small"
            :color="item.puedeRenovar ? 'success' : 'secondary'"
          >
            {{ item.puedeRenovar ? 'Sí' : 'No' }}
          </v-chip>
        </template>

      </v-data-table>
    </v-card>

  </div>
</template>


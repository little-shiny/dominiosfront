<script setup>
import { ref, onMounted } from 'vue'
import clienteService from '@/services/clienteService'
import DataTable from '@/components/DataTable.vue'

const clientes = ref([])
const cargando = ref(false)
const error = ref(null)

const headers = [
  { title: 'Cliente', key: 'nombre', minWidth: '180px' },
  { title: 'Email', key: 'email', minWidth: '200px' },
  { title: 'Dominios', key: 'totalDominios', align: 'center' },
  { title: 'Pendientes', key: 'pendientesRenovacion', align: 'center' },
  { title: 'Renovados', key: 'renovados', align: 'center' },
  { title: 'Rechazados', key: 'rechazados', align: 'center' },
  { title: 'Por facturar', key: 'pendientesFacturacion', align: 'center' },
  { title: 'Acciones', key: 'acciones', sortable: false, align: 'end' }
]

async function cargarClientes() {
  cargando.value = true
  error.value = null

  try {
    clientes.value = await clienteService.obtenerTodos()
  } catch (err) {
    console.error(err)
    error.value = 'No se han podido cargar los clientes.'
  } finally {
    cargando.value = false
  }
}

function verCliente(item) {
  console.log('Cliente seleccionado:', item.id)
}

onMounted(cargarClientes)
</script>

<template>
  <div class="page-container">
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h1>Clientes</h1>
        <p class="text-medium-emphasis">
          Gestión de clientes y sus dominios
        </p>
      </div>

      <div class="d-flex align-center ga-2">
        <v-btn color="primary" prepend-icon="mdi-plus" :to="{ name: 'ClienteNuevo' }">
          Nuevo cliente
        </v-btn>

        <v-btn icon="mdi-refresh" variant="outlined" :loading="cargando" @click="cargarClientes" />
      </div>
    </div>

    <v-alert v-if="error" type="error" class="mb-4">
      {{ error }}
    </v-alert>

    <v-card>
      <v-card-title>Listado de clientes</v-card-title>

      <DataTable :headers="headers" :items="clientes" :loading="cargando" search-placeholder="Buscar clientes..."
        no-data-text="No hay clientes disponibles">
        <template #item.acciones="{ item }">
          <div class="d-flex justify-end">
            <v-btn icon="mdi-eye" variant="text" color="primary" size="small" @click="verCliente(item)" />
            <v-btn icon="mdi-pencil" variant="text" color="primary" size="small" :to="{
              name: 'ClienteEditar',
              params: { id: item.id }
            }" />
          </div>
        </template>
      </DataTable>
    </v-card>
  </div>
</template>

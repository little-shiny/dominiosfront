<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import dominioService from '@/services/dominioService'
import DataTable from '@/components/DataTable.vue'
import StatusChip from '@/components/StatusChip.vue'

const dominios = ref([])
const cargando = ref(false)
const error = ref(null)
const router = useRouter()

const headers = [
  { title: 'Dominio', key: 'nombreDominio' },
  { title: 'Cliente', key: 'clienteNombre' },
  { title: 'Email', key: 'clienteEmail' },
  { title: 'Fecha de expiración', key: 'fechaExpiracion' },
  { title: 'Estado', key: 'estado' },
  { title: 'Renovación', key: 'estadoRenovacion' },
  { title: 'Registrador', key: 'registrador' },
  { title: 'Acciones', key: 'acciones', sortable: false, align: 'end' }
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

function verDominio(item) {
  router.push({
    name: 'DominioDetalle',
    params: {
      id: item.id
    }
  })
}

function editarDominio(item) {
  router.push({
    name: 'DominioEditar',
    params: {
      id: item.id
    }
  })
}

onMounted(cargarDominios)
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

      <div class="d-flex align-center ga-2">

        <v-btn color="primary" prepend-icon="mdi-plus" :to="{ name: 'DominioNuevo' }">
          Nuevo dominio
        </v-btn>

        <v-btn icon="mdi-refresh" variant="outlined" :loading="cargando" @click="cargarDominios" />

      </div>
    </div>

    <v-alert v-if="error" type="error" class="mb-4">
      {{ error }}
    </v-alert>

    <v-card>
      <v-card-title>Listado de dominios</v-card-title>

      <DataTable :headers="headers" :items="dominios" :loading="cargando" search-placeholder="Buscar dominios..."
        no-data-text="No hay dominios disponibles">
        <template #[`item.estado`]="{ item }">
          <StatusChip :status="item.estado" />
        </template>

        <template #[`item.estadoRenovacion`]="{ item }">
          <StatusChip :status="item.estadoRenovacion" />
        </template>

        <template #[`item.acciones`]="{ item }">
          <div class="d-flex justify-end">
            <v-btn icon="mdi-note-text-outline" variant="text" color="primary" size="small" title="Ver detalle"
              @click="verDominio(item)" />

            <v-btn icon="mdi-pencil" variant="text" color="primary" size="small" title="Editar dominio"
              @click="editarDominio(item)" />
          </div>
        </template>
      </DataTable>
    </v-card>
  </div>
</template>

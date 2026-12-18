<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import dominioService from '@/services/dominioService'
import DataTable from '@/components/DataTable.vue'

const router = useRouter()

const dominios = ref([])
const cargando = ref(false)
const error = ref(null)

const pendientes = computed(() =>
  dominios.value.filter(d => d.pendienteFacturacion)
)

const headers = [
  { title: 'Dominio', key: 'nombreDominio' },
  { title: 'Cliente', key: 'clienteNombre' },
  { title: 'Última facturación', key: 'ultimaFacturacion' },
  { title: 'Próxima facturación', key: 'proximaFacturacion' },
  { title: 'Situación', key: 'situacion' },
  { title: 'Acciones', key: 'acciones', sortable: false, align: 'end' }
]

function formatearFecha(fecha) {
  if (!fecha) return 'Nunca facturado'

  return new Date(`${fecha}T00:00:00`).toLocaleDateString('es-ES')
}

function verDominio(item) {
  router.push({
    name: 'DominioDetalle',
    params: { id: item.id }
  })
}

async function cargarDominios() {
  cargando.value = true
  error.value = null

  try {
    dominios.value = await dominioService.obtenerTodos()
  } catch (err) {
    console.error('Error al cargar facturaciones pendientes:', err)
    error.value = 'No se han podido cargar las facturaciones pendientes.'
  } finally {
    cargando.value = false
  }
}

onMounted(cargarDominios)
</script>

<template>
  <div class="page-container">
    <div class="d-flex align-center justify-space-between mb-6">
      <div>
        <h1>Facturaciones pendientes</h1>
        <p class="text-medium-emphasis">
          Dominios que necesitan una nueva facturación.
        </p>
      </div>

      <v-btn
        icon="mdi-refresh"
        variant="outlined"
        :loading="cargando"
        @click="cargarDominios"
      />
    </div>

    <v-alert v-if="error" type="error" class="mb-4">
      {{ error }}
    </v-alert>

    <v-card class="mb-4 pa-4">
      <div class="d-flex align-center ga-3">
        <v-icon color="warning" size="32">mdi-receipt-clock-outline</v-icon>

        <div>
          <div class="text-h4">{{ pendientes.length }}</div>
          <div class="text-medium-emphasis">
            Dominios pendientes de facturación
          </div>
        </div>
      </div>
    </v-card>

    <v-card>
      <v-card-title>Listado de facturaciones pendientes</v-card-title>

      <DataTable
        :headers="headers"
        :items="pendientes"
        :loading="cargando"
        search-placeholder="Buscar dominio o cliente..."
        no-data-text="No hay dominios pendientes de facturación"
      >
        <template #[`item.ultimaFacturacion`]="{ item }">
          {{ formatearFecha(item.ultimaFacturacion) }}
        </template>

        <template #[`item.proximaFacturacion`]="{ item }">
          {{ formatearFecha(item.proximaFacturacion) }}
        </template>

        <template #[`item.situacion`]="{ item }">
          <v-chip
            :color="item.ultimaFacturacion ? 'warning' : 'error'"
            size="small"
          >
            {{ item.ultimaFacturacion ? 'Pendiente' : 'Sin facturar' }}
          </v-chip>
        </template>

        <template #[`item.acciones`]="{ item }">
          <div class="d-flex justify-end">
            <v-btn
              color="primary"
              variant="text"
              size="small"
              prepend-icon="mdi-receipt-text"
              @click="verDominio(item)"
            >
              Gestionar
            </v-btn>
          </div>
        </template>
      </DataTable>
    </v-card>
  </div>
</template>

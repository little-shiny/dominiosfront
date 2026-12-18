<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import dominioService from '@/services/dominioService'
import DataTable from '@/components/DataTable.vue'

const router = useRouter()

const dominios = ref([])
const cargando = ref(false)
const error = ref(null)
const dialogFacturacion = ref(false)
const dominioFacturacion = ref(null)
const guardandoFacturacion = ref(false)

const facturacion = ref({
  fechaFactura: '',
  periodicidadMeses: null,
  nota: ''
})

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

function abrirDialogoFacturacion(item) {
  dominioFacturacion.value = item

  const hoy = new Date()

  const fechaHoy = [
    hoy.getFullYear(),
    String(hoy.getMonth() + 1).padStart(2, '0'),
    String(hoy.getDate()).padStart(2, '0')
  ].join('-')

  facturacion.value = {
    fechaFactura: fechaHoy,
    periodicidadMeses: 12,
    nota: ''
  }

  dialogFacturacion.value = true
}

function cerrarDialogoFacturacion() {
  if (guardandoFacturacion.value) return

  dialogFacturacion.value = false
  dominioFacturacion.value = null
}

async function guardarFacturacion() {
  if (
    !facturacion.value.fechaFactura ||
    !facturacion.value.periodicidadMeses
  ) return

  guardandoFacturacion.value = true
  error.value = null

  try {
    await dominioService.registrarFacturacion(
      dominioFacturacion.value.id,
      facturacion.value
    )

    dialogFacturacion.value = false
    dominioFacturacion.value = null

    await cargarDominios()
  } catch (err) {
    console.error('Error al registrar la facturación:', err)

    error.value =
      err.response?.data?.message ||
      'No se ha podido registrar la facturación.'
  } finally {
    guardandoFacturacion.value = false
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

      <v-btn icon="mdi-refresh" variant="outlined" :loading="cargando" @click="cargarDominios" />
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

      <DataTable :headers="headers" :items="pendientes" :loading="cargando"
        search-placeholder="Buscar dominio o cliente..." no-data-text="No hay dominios pendientes de facturación">
        <template #[`item.ultimaFacturacion`]="{ item }">
          {{ formatearFecha(item.ultimaFacturacion) }}
        </template>

        <template #[`item.proximaFacturacion`]="{ item }">
          {{ formatearFecha(item.proximaFacturacion) }}
        </template>

        <template #[`item.situacion`]="{ item }">
          <v-chip :color="item.ultimaFacturacion ? 'warning' : 'error'" size="small">
            {{ item.ultimaFacturacion ? 'Pendiente' : 'Sin facturar' }}
          </v-chip>
        </template>

        <template #[`item.acciones`]="{ item }">
          <div class="d-flex align-center justify-end">
            <v-btn icon="mdi-receipt-text-check" variant="text" color="primary" size="small"
              title="Registrar facturación" @click="abrirDialogoFacturacion(item)" />

            <v-btn color="primary" variant="text" size="small" prepend-icon="mdi-eye-outline"
              @click="verDominio(item)">
              Ver detalle
            </v-btn>
          </div>
        </template>
      </DataTable>
    </v-card>
  </div>

  <v-dialog v-model="dialogFacturacion" max-width="550" persistent>
    <v-card rounded="lg">
      <v-card-title class="pa-5">
        <div class="d-flex align-center ga-3">
          <v-icon color="primary">mdi-receipt-text-check</v-icon>
          Registrar facturación
        </div>
      </v-card-title>

      <v-divider />

      <v-card-text class="pa-5">
        <div class="mb-5">
          <div class="text-subtitle-1 font-weight-bold">
            {{ dominioFacturacion?.nombreDominio }}
          </div>

          <div class="text-medium-emphasis text-body-2">
            {{ dominioFacturacion?.clienteNombre }}
          </div>
        </div>

        <v-form @submit.prevent="guardarFacturacion">
          <v-text-field v-model="facturacion.fechaFactura" label="Fecha de facturación" type="date" variant="outlined"
            required />

          <v-select v-model="facturacion.periodicidadMeses" label="Periodicidad de facturación" :items="[
            { title: '1 mes', value: 1 },
            { title: '3 meses', value: 3 },
            { title: '6 meses', value: 6 },
            { title: '12 meses', value: 12 },
            { title: '24 meses', value: 24 }
          ]" variant="outlined" required />

          <v-textarea v-model="facturacion.nota" label="Observaciones" variant="outlined" rows="3" auto-grow />

          <v-alert type="info" variant="tonal" density="compact" class="mb-4">
            Se registrará una nueva facturación en el historial del dominio.
            La próxima fecha de facturación se calculará según la periodicidad indicada.
          </v-alert>

          <div class="d-flex justify-end ga-3">
            <v-btn variant="outlined" :disabled="guardandoFacturacion" @click="cerrarDialogoFacturacion">
              Cancelar
            </v-btn>

            <v-btn color="primary" prepend-icon="mdi-check" type="submit" :loading="guardandoFacturacion">
              Confirmar facturación
            </v-btn>
          </div>
        </v-form>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

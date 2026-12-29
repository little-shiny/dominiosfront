<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import dominioService from '@/services/dominioService'
import DataTable from '@/components/DataTable.vue'
import StatusChip from '@/components/StatusChip.vue'

const dominios = ref([])
const cargando = ref(false)
const error = ref(null)
const dialogRenovacion = ref(false)
const dominioSeleccionado = ref(null)
const guardandoRenovacion = ref(false)
const dialogAdvertenciaRechazo = ref(false)
const confirmarRechazo = ref(false)
const dialogFacturacion = ref(false)
const dominioFacturacion = ref(null)
const guardandoFacturacion = ref(false)
const estadosEditando = ref(new Set())
const opcionesEstado = [
  { title: 'Activo', value: 'ACTIVO' },
  { title: 'Aviso enviado', value: 'AVISO_ENVIADO' },
  { title: 'Expirado sin respuesta', value: 'EXPIRADO_SIN_RESPUESTA' },
  { title: 'Baja', value: 'BAJA' }
]
const opcionesRenovacion = [
  { title: 'Sin renovación', value: 'SIN_RENOVACION' },
  { title: 'Pendiente', value: 'PENDIENTE_RENOVACION' },
  { title: 'Renovado', value: 'RENOVADO' },
  { title: 'Rechazado', value: 'RECHAZADO' }
]
const opcionesFacturacion = [
  { title: 'Pendiente de facturar', value: 'PENDIENTE_FACTURAR' },
  { title: 'Facturado', value: 'FACTURADO' }
]

const facturacion = ref({
  fechaFactura: '',
  periodicidadMeses: null,
  nota: ''
})

const renovacion = ref({
  fechaRenovacion: '',
  nuevaFechaExpiracion: '',
  nota: ''
})

const router = useRouter()

const headers = [
  { title: 'Fecha de expiración', key: 'fechaExpiracion' },
  { title: 'Dominio', key: 'nombreDominio' },
  { title: 'Cliente', key: 'clienteNombre' },
  { title: 'Estado', key: 'estado' },
  { title: 'Renovación', key: 'estadoRenovacion' },
  { title: 'Facturado', key: 'estadoFacturacion'}, // TODO 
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

async function actualizarEstado(item, campo, valor) {
  const clave = `${item.id}-${campo}`
  if (estadosEditando.value.has(clave) || item[campo] === valor) return
  estadosEditando.value = new Set(estadosEditando.value).add(clave)
  const anterior = item[campo]
  item[campo] = valor
  error.value = null
  try {
    await dominioService.actualizarEstado(item.id, { [campo]: valor })
  } catch (err) {
    item[campo] = anterior
    error.value = err.response?.data?.message || 'No se ha podido actualizar el estado.'
  } finally {
    const pendientes = new Set(estadosEditando.value)
    pendientes.delete(clave)
    estadosEditando.value = pendientes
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

function abrirDialogoRenovacion(item) {
  dominioSeleccionado.value = item
  confirmarRechazo.value = false

  if (item.estadoRenovacion === 'RECHAZADO') {
    dialogAdvertenciaRechazo.value = true
    return
  }

  prepararFormularioRenovacion()
}
function prepararFormularioRenovacion() {
  const fechaHoy = new Date()

  const fechaRenovacion = [
    fechaHoy.getFullYear(),
    String(fechaHoy.getMonth() + 1).padStart(2, '0'),
    String(fechaHoy.getDate()).padStart(2, '0')
  ].join('-')

  const fechaExpiracion = new Date(fechaHoy)
  fechaExpiracion.setFullYear(fechaExpiracion.getFullYear() + 1)

  const nuevaFechaExpiracion = [
    fechaExpiracion.getFullYear(),
    String(fechaExpiracion.getMonth() + 1).padStart(2, '0'),
    String(fechaExpiracion.getDate()).padStart(2, '0')
  ].join('-')

  renovacion.value = {
    fechaRenovacion,
    nuevaFechaExpiracion,
    nota: ''
  }

  dialogAdvertenciaRechazo.value = false
  dialogRenovacion.value = true
}

function cerrarDialogoRenovacion() {
  if (guardandoRenovacion.value) return

  dialogRenovacion.value = false
  dominioSeleccionado.value = null
}

async function guardarRenovacion() {
  if (
    !renovacion.value.fechaRenovacion ||
    !renovacion.value.nuevaFechaExpiracion
  ) {
    return
  }

  if (
    renovacion.value.nuevaFechaExpiracion <
    renovacion.value.fechaRenovacion
  ) {
    error.value = 'La nueva fecha de expiración no puede ser anterior a la fecha de renovación.'
    return
  }

  guardandoRenovacion.value = true
  error.value = null

  try {
    await dominioService.renovar(
      dominioSeleccionado.value.id,
      {
        ...renovacion.value,
        confirmarRenovacionRechazada: confirmarRechazo.value
      }
    )

    dialogRenovacion.value = false
    dominioSeleccionado.value = null

    await cargarDominios()

  } catch (err) {
    console.error('Error al registrar la renovación:', err)

    error.value = err.response?.data?.message
      || 'No se ha podido registrar la renovación.'

  } finally {
    guardandoRenovacion.value = false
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
          <v-menu>
            <template #activator="{ props }"><v-btn v-bind="props" variant="text" class="status-cell" :loading="estadosEditando.has(`${item.id}-estado`)" aria-label="Cambiar estado"><StatusChip :status="item.estado" /></v-btn></template>
            <v-list density="compact"><v-list-item v-for="opcion in opcionesEstado" :key="opcion.value" :title="opcion.title" :active="item.estado === opcion.value" @click="actualizarEstado(item, 'estado', opcion.value)" /></v-list>
          </v-menu>
        </template>

        <template #[`item.estadoRenovacion`]="{ item }">
          <v-menu>
            <template #activator="{ props }"><v-btn v-bind="props" variant="text" class="status-cell" :loading="estadosEditando.has(`${item.id}-estadoRenovacion`)" aria-label="Cambiar estado de renovación"><StatusChip :status="item.estadoRenovacion" /></v-btn></template>
            <v-list density="compact"><v-list-item v-for="opcion in opcionesRenovacion" :key="opcion.value" :title="opcion.title" :active="item.estadoRenovacion === opcion.value" @click="actualizarEstado(item, 'estadoRenovacion', opcion.value)" /></v-list>
          </v-menu>
        </template>

        <template #[`item.estadoFacturacion`]="{ item }">
          <v-menu v-if="item.estadoFacturacion">
            <template #activator="{ props }"><v-btn v-bind="props" variant="text" class="status-cell" :loading="estadosEditando.has(`${item.id}-estadoFacturacion`)" aria-label="Cambiar estado de facturación"><StatusChip :status="item.estadoFacturacion" /></v-btn></template>
            <v-list density="compact"><v-list-item v-for="opcion in opcionesFacturacion" :key="opcion.value" :title="opcion.title" :active="item.estadoFacturacion === opcion.value" @click="actualizarEstado(item, 'estadoFacturacion', opcion.value)" /></v-list>
          </v-menu>
          <StatusChip v-else :status="item.estadoFacturacion" />
        </template>

        <template #[`item.acciones`]="{ item }">
          <div class="d-flex justify-end">
            <v-btn icon="mdi-note-text-outline" variant="text" color="primary" size="small" title="Ver detalle"
              @click="verDominio(item)" />

            <v-btn icon="mdi-pencil" variant="text" color="primary" size="small" title="Editar dominio"
              @click="editarDominio(item)" />

            <v-btn icon="mdi-autorenew" variant="text" color="success" size="small" title="Registrar renovación"
              :disabled="item.estadoRenovacion === 'RENOVADO'" @click="abrirDialogoRenovacion(item)" />

            <v-btn icon="mdi-receipt-text-check" variant="text" color="primary" size="small"
              title="Registrar facturación" @click="abrirDialogoFacturacion(item)" />
          </div>
        </template>
      </DataTable>
      <v-dialog v-model="dialogRenovacion" max-width="550" persistent>
        <v-card rounded="lg">

          <v-card-title class="pa-5">
            <div class="d-flex align-center ga-3">
              <v-icon color="success">mdi-autorenew</v-icon>
              Registrar renovación
            </div>
          </v-card-title>

          <v-divider />

          <v-card-text class="pa-5">

            <div class="mb-5">
              <div class="text-subtitle-1 font-weight-bold">
                {{ dominioSeleccionado?.nombreDominio }}
              </div>

              <div class="text-medium-emphasis text-body-2">
                {{ dominioSeleccionado?.clienteNombre }}
              </div>
            </div>

            <v-form @submit.prevent="guardarRenovacion">

              <v-text-field v-model="renovacion.fechaRenovacion" label="Fecha de renovación" type="date"
                variant="outlined" required />

              <v-text-field v-model="renovacion.nuevaFechaExpiracion" label="Nueva fecha de expiración" type="date"
                variant="outlined" required />

              <v-textarea v-model="renovacion.nota" label="Observaciones" variant="outlined" rows="3" auto-grow />

              <v-alert type="info" variant="tonal" density="compact" class="mb-4">
                Al confirmar, el dominio quedará marcado como renovado
                y se guardará el cambio en su historial.
              </v-alert>

              <div class="d-flex justify-end ga-3">

                <v-btn variant="outlined" :disabled="guardandoRenovacion" @click="cerrarDialogoRenovacion">
                  Cancelar
                </v-btn>

                <v-btn color="success" prepend-icon="mdi-check" type="submit" :loading="guardandoRenovacion">
                  Confirmar renovación
                </v-btn>
              </div>
            </v-form>
          </v-card-text>
        </v-card>
      </v-dialog>
      <v-dialog v-model="dialogAdvertenciaRechazo" max-width="500">
        <v-card rounded="lg">

          <v-card-title class="pa-5">
            <div class="d-flex align-center ga-3">
              <v-icon color="warning" size="28">
                mdi-alert
              </v-icon>
              Renovación rechazada por el cliente
            </div>
          </v-card-title>

          <v-divider />

          <v-card-text class="pa-5">

            <p class="mb-3">
              El cliente ha rechazado previamente la renovación de:
            </p>

            <div class="font-weight-bold text-body-1 mb-4">
              {{ dominioSeleccionado?.nombreDominio }}
            </div>

            <v-alert type="warning" variant="tonal">
              ¿Confirmas que quieres continuar con la renovación
              a pesar del rechazo del cliente?
            </v-alert>

          </v-card-text>

          <v-card-actions class="pa-5 pt-0">

            <v-spacer />

            <v-btn variant="outlined" @click="dialogAdvertenciaRechazo = false">
              Cancelar
            </v-btn>

            <v-btn color="warning" @click="continuarRenovacionRechazada">
              Continuar renovación
            </v-btn>

          </v-card-actions>

        </v-card>
      </v-dialog>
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

<style scoped>
.status-cell { min-width: 0; padding: 0 4px; height: auto; }
</style>

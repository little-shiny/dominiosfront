<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import dominioService from '@/services/dominioService'
import StatusChip from '@/components/StatusChip.vue'

const props = defineProps({
  id: {
    type: String,
    required: true
  }
})

const router = useRouter()

const dominio = ref(null)
const cargando = ref(false)
const error = ref(null)
const guardando = ref(false)

const dialogRenovacion = ref(false)
const dialogFacturacion = ref(false)

const renovacion = ref({
  fechaRenovacion: new Date().toISOString().substring(0, 10),
  nuevaFechaExpiracion: null,
  nota: ''
})

const facturacion = ref({
  fechaFactura: new Date().toISOString().substring(0, 10),
  periodicidadMeses: 12,
  nota: ''
})

const periodos = [
  { title: 'Cada 3 meses', value: 3 },
  { title: 'Cada 6 meses', value: 6 },
  { title: 'Cada 12 meses', value: 12 },
  { title: 'Cada 24 meses', value: 24 }
]

const historialFacturaciones = computed(() => {
  return dominio.value?.facturaciones || []
})

const historialEventos = computed(() => {
  return dominio.value?.historial || []
})

async function cargarDominio() {
  cargando.value = true
  error.value = null

  try {
    dominio.value = await dominioService.obtenerPorId(props.id)
  } catch (err) {
    console.error('Error cargando dominio:', err)
    error.value = 'No se ha podido cargar la información del dominio.'
  } finally {
    cargando.value = false
  }
}

function abrirRenovacion() {
  renovacion.value = {
    fechaRenovacion: new Date().toISOString().substring(0, 10),
    nuevaFechaExpiracion: dominio.value.fechaExpiracion || null,
    nota: ''
  }

  dialogRenovacion.value = true
}

function abrirFacturacion() {
  facturacion.value = {
    fechaFactura: new Date().toISOString().substring(0, 10),
    periodicidadMeses: 12,
    nota: ''
  }

  dialogFacturacion.value = true
}

async function guardarRenovacion() {
  if (
    !renovacion.value.fechaRenovacion ||
    !renovacion.value.nuevaFechaExpiracion
  ) {
    error.value = 'Debes indicar las dos fechas de la renovación.'
    return
  }

  if (
    renovacion.value.nuevaFechaExpiracion <
    renovacion.value.fechaRenovacion
  ) {
    error.value = 'La nueva fecha de expiración debe ser posterior a la fecha de renovación.'
    return
  }

  guardando.value = true
  error.value = null

  try {
    await dominioService.renovar(props.id, renovacion.value)

    dialogRenovacion.value = false
    await cargarDominio()
  } catch (err) {
    console.error('Error registrando renovación:', err)
    error.value = err.response?.data?.message ||
      'No se ha podido registrar la renovación.'
  } finally {
    guardando.value = false
  }
}

async function guardarFacturacion() {
  if (
    !facturacion.value.fechaFactura ||
    !facturacion.value.periodicidadMeses
  ) {
    error.value = 'Debes indicar la fecha y la periodicidad.'
    return
  }

  guardando.value = true
  error.value = null

  try {
    await dominioService.registrarFacturacion(
      props.id,
      facturacion.value
    )

    dialogFacturacion.value = false
    await cargarDominio()
  } catch (err) {
    console.error('Error registrando facturación:', err)
    error.value = err.response?.data?.message ||
      'No se ha podido registrar la facturación.'
  } finally {
    guardando.value = false
  }
}

function editarDominio() {
  router.push({
    name: 'DominioEditar',
    params: { id: props.id }
  })
}

function volver() {
  router.push({ name: 'Dominios' })
}

function formatearFecha(fecha) {
  if (!fecha) return '—'

  return new Date(`${fecha}T00:00:00`).toLocaleDateString('es-ES')
}

onMounted(cargarDominio)
</script>

<template>
  <div class="page-container">

    <v-btn variant="text" prepend-icon="mdi-arrow-left" class="mb-4" @click="volver">
      Volver a dominios
    </v-btn>

    <v-progress-linear v-if="cargando" indeterminate color="primary" class="mb-4" />

    <v-alert v-if="error" type="error" variant="tonal" closable class="mb-4" @click:close="error = null">
      {{ error }}
    </v-alert>

    <template v-if="dominio">

      <!-- CABECERA -->
      <div class="d-flex justify-space-between align-center flex-wrap ga-3 mb-6">
        <div>
          <h1>{{ dominio.nombreDominio }}</h1>
          <p class="text-medium-emphasis">
            {{ dominio.clienteNombre }}
          </p>
        </div>

        <div class="d-flex ga-2">
          <v-btn variant="outlined" prepend-icon="mdi-pencil" @click="editarDominio">
            Editar
          </v-btn>

          <v-btn v-if="dominio.puedeRenovar" color="success" prepend-icon="mdi-refresh" @click="abrirRenovacion">
            Registrar renovación
          </v-btn>

          <v-btn color="primary" prepend-icon="mdi-receipt-text-plus" @click="abrirFacturacion">
            Registrar facturación
          </v-btn>
        </div>
      </div>

      <!-- INFORMACIÓN GENERAL -->
      <v-row>

        <v-col cols="12" md="6">
          <v-card height="100%">
            <v-card-title>Información del dominio</v-card-title>

            <v-card-text>
              <div class="mb-3">
                <div class="text-medium-emphasis text-caption">Cliente</div>
                <div>{{ dominio.clienteNombre }}</div>
              </div>

              <div class="mb-3">
                <div class="text-medium-emphasis text-caption">Email</div>
                <div>{{ dominio.clienteEmail }}</div>
              </div>

              <div class="mb-3">
                <div class="text-medium-emphasis text-caption">Registrador</div>
                <div>{{ dominio.registrador }}</div>
              </div>

              <div class="mb-3">
                <div class="text-medium-emphasis text-caption">
                  Fecha de expiración
                </div>
                <div>{{ formatearFecha(dominio.fechaExpiracion) }}</div>
              </div>

              <div class="d-flex ga-2 flex-wrap">
                <StatusChip :status="dominio.estado" />
                <StatusChip :status="dominio.estadoRenovacion" />
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <!-- FACTURACIÓN ACTUAL -->
        <v-col cols="12" md="6">
          <v-card height="100%">
            <v-card-title>Situación de facturación</v-card-title>

            <v-card-text>
              <template v-if="historialFacturaciones.length">
                <div class="mb-3">
                  <div class="text-medium-emphasis text-caption">
                    Última facturación
                  </div>
                  <div>
                    {{ formatearFecha(historialFacturaciones[0].fechaFactura) }}
                  </div>
                </div>

                <div class="mb-3">
                  <div class="text-medium-emphasis text-caption">
                    Periodicidad
                  </div>
                  <div>
                    {{ historialFacturaciones[0].periodicidadMeses }} meses
                  </div>
                </div>

                <div class="mb-3">
                  <div class="text-medium-emphasis text-caption">
                    Próxima facturación
                  </div>
                  <div>
                    {{ formatearFecha(historialFacturaciones[0].proximaFacturacion) }}
                  </div>
                </div>

                <v-chip
                  :color="historialFacturaciones[0].proximaFacturacion <= new Date().toISOString().substring(0, 10) ? 'warning' : 'success'">
                  {{
                    historialFacturaciones[0].proximaFacturacion <= new Date().toISOString().substring(0, 10)
                      ? 'Pendiente de facturar' : 'Al día' }} </v-chip>
              </template>

              <v-alert v-else type="warning" variant="tonal">
                Este dominio todavía no tiene ninguna facturación registrada.
              </v-alert>
            </v-card-text>
          </v-card>
        </v-col>

      </v-row>

      <!-- HISTÓRICO DE FACTURACIONES -->
      <v-card class="mt-6">
        <v-card-title class="d-flex justify-space-between align-center">
          Histórico de facturaciones

          <v-btn color="primary" size="small" prepend-icon="mdi-plus" @click="abrirFacturacion">
            Nueva facturación
          </v-btn>
        </v-card-title>

        <v-divider />

        <v-table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Periodicidad</th>
              <th>Próxima facturación</th>
              <th>Nota</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="factura in historialFacturaciones" :key="factura.id">
              <td>{{ formatearFecha(factura.fechaFactura) }}</td>
              <td>{{ factura.periodicidadMeses }} meses</td>
              <td>{{ formatearFecha(factura.proximaFacturacion) }}</td>
              <td>{{ factura.nota || '—' }}</td>
            </tr>

            <tr v-if="!historialFacturaciones.length">
              <td colspan="4" class="text-center text-medium-emphasis">
                No hay facturaciones registradas.
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card>

      <!-- HISTORIAL DE EVENTOS -->
      <v-card class="mt-6">
        <v-card-title>Historial de actividad</v-card-title>

        <v-divider />

        <v-table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Evento</th>
              <th>Detalle</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="evento in historialEventos" :key="evento.id">
              <td>{{ new Date(evento.fecha).toLocaleString('es-ES') }}</td>
              <td>{{ evento.tipoEvento }}</td>
              <td>{{ evento.detalle }}</td>
            </tr>

            <tr v-if="!historialEventos.length">
              <td colspan="3" class="text-center text-medium-emphasis">
                No hay eventos registrados.
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card>

    </template>

    <!-- DIÁLOGO DE RENOVACIÓN -->
    <v-dialog v-model="dialogRenovacion" max-width="550">
      <v-card>
        <v-card-title>Registrar renovación</v-card-title>

        <v-card-text>
          <p class="text-medium-emphasis mb-4">
            Indica cuándo se realizó la renovación en el registrador y cuál es
            la nueva fecha de expiración.
          </p>

          <v-text-field v-model="renovacion.fechaRenovacion" label="Fecha de renovación" type="date"
            variant="outlined" />

          <v-text-field v-model="renovacion.nuevaFechaExpiracion" label="Nueva fecha de expiración" type="date"
            variant="outlined" />

          <v-textarea v-model="renovacion.nota" label="Nota (opcional)" variant="outlined" rows="3" />
        </v-card-text>

        <v-card-actions>
          <v-spacer />

          <v-btn variant="text" @click="dialogRenovacion = false">
            Cancelar
          </v-btn>

          <v-btn color="success" :loading="guardando" @click="guardarRenovacion">
            Confirmar renovación
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- DIÁLOGO DE FACTURACIÓN -->
    <v-dialog v-model="dialogFacturacion" max-width="550">
      <v-card>
        <v-card-title>Registrar facturación</v-card-title>

        <v-card-text>
          <p class="text-medium-emphasis mb-4">
            Registra la fecha en la que se ha facturado el dominio al cliente.
          </p>

          <v-text-field v-model="facturacion.fechaFactura" label="Fecha de facturación" type="date"
            variant="outlined" />

          <v-select v-model="facturacion.periodicidadMeses" label="Periodicidad" :items="periodos" variant="outlined" />

          <v-textarea v-model="facturacion.nota" label="Nota (opcional)" variant="outlined" rows="3" />
        </v-card-text>

        <v-card-actions>
          <v-spacer />

          <v-btn variant="text" @click="dialogFacturacion = false">
            Cancelar
          </v-btn>

          <v-btn color="primary" :loading="guardando" @click="guardarFacturacion">
            Registrar facturación
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </div>
</template>

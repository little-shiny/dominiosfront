<script setup>
import { computed, onMounted, ref } from 'vue'
import api from '@/services/api'

const resumen = ref({ enviadosHoy: 0, erroresHoy: 0, pendientesRespuesta: 0, aceptados: 0, rechazados: 0, renovacionesRealizadasHoy: 0 })
const avisos = ref([])
const dominios = ref([])
const cargando = ref(false)
const enviando = ref(false)
const error = ref('')
const exito = ref('')
const filtroEstado = ref('')
const filtroCliente = ref(null)
const filtroTexto = ref('')
const desde = ref('')
const hasta = ref('')
const dialogoEnvio = ref(false)
const clienteId = ref(null)
const seleccionados = ref([])
const umbral = ref(null)

const estados = ['PENDIENTE_ENVIO', 'ENVIADO', 'ERROR', 'RESPONDIDO', 'EXPIRADO', 'SUSTITUIDO']
const clientes = computed(() => {
  const mapa = new Map()
  dominios.value.forEach((dominio) => mapa.set(dominio.clienteId, { id: dominio.clienteId, nombre: dominio.clienteNombre }))
  return [...mapa.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
})
const dominiosCliente = computed(() => dominios.value.filter((dominio) => dominio.clienteId === clienteId.value))
const filtrados = computed(() => avisos.value.filter((aviso) => {
  const texto = [aviso.clienteNombre, aviso.emailDestino, ...(aviso.dominios || []).map((dominio) => dominio.nombreDominio)].join(' ').toLowerCase()
  return (!filtroTexto.value || texto.includes(filtroTexto.value.toLowerCase()))
    && (!filtroEstado.value || aviso.estado === filtroEstado.value)
    && (filtroCliente.value == null || aviso.clienteId === filtroCliente.value)
}))

const nombreEstado = (estado) => ({
  ENVIADO: 'Enviado', ERROR: 'Error', RESPONDIDO: 'Respondido', PENDIENTE_ENVIO: 'Pendiente de envío',
  EXPIRADO: 'Expirado', SUSTITUIDO: 'Sustituido'
}[estado] || estado)
const colorEstado = (estado) => ({ ENVIADO: 'success', ERROR: 'error', RESPONDIDO: 'info', PENDIENTE_ENVIO: 'primary', EXPIRADO: 'warning', SUSTITUIDO: 'grey' }[estado] || 'default')
const fecha = (valor) => valor ? new Date(valor).toLocaleString('es-ES') : '—'
const parametrosFiltro = () => ({ desde: desde.value || undefined, hasta: hasta.value || undefined, clienteId: filtroCliente.value ?? undefined, estado: filtroEstado.value || undefined })

async function cargar() {
  cargando.value = true
  error.value = ''
  try {
    const [respuestaResumen, respuestaAvisos, respuestaDominios] = await Promise.all([
      api.get('/api/renovaciones/admin/resumen'),
      api.get('/api/renovaciones/admin/avisos', { params: parametrosFiltro() }),
      api.get('/api/dominios')
    ])
    resumen.value = respuestaResumen.data
    avisos.value = respuestaAvisos.data
    dominios.value = respuestaDominios.data
  } catch (e) {
    error.value = e.response?.data?.message || 'No se ha podido cargar la gestión de avisos.'
  } finally {
    cargando.value = false
  }
}

function abrirEnvio() {
  clienteId.value = null
  seleccionados.value = []
  umbral.value = null
  dialogoEnvio.value = true
}

async function enviarManual() {
  enviando.value = true
  error.value = ''
  exito.value = ''
  try {
    const { data } = await api.post('/api/renovaciones/admin/enviar', { clienteId: clienteId.value, dominios: seleccionados.value, umbral: umbral.value, tipo: 'MANUAL' })
    if (!data.enviado) throw new Error(data.mensaje || 'El correo no se pudo enviar.')
    dialogoEnvio.value = false
    exito.value = 'Aviso enviado correctamente.'
    await cargar()
  } catch (e) {
    error.value = e.response?.data?.message || e.message || 'No se ha podido enviar el aviso.'
  } finally {
    enviando.value = false
  }
}

async function reenviar(aviso) {
  if (!window.confirm(`¿Generar un enlace nuevo y reenviar a ${aviso.emailDestino}?`)) return
  error.value = ''
  exito.value = ''
  try {
    const { data } = await api.post(`/api/renovaciones/admin/avisos/${aviso.id}/reenviar`)
    if (!data.enviado) throw new Error(data.mensaje || 'El correo no se pudo enviar.')
    exito.value = 'Aviso reenviado correctamente. El enlace anterior queda sustituido.'
    await cargar()
  } catch (e) {
    error.value = e.response?.data?.message || e.message || 'No se ha podido reenviar.'
  }
}

onMounted(cargar)
</script>

<template>
  <div class="page-container">
    <div class="d-flex align-center justify-space-between mb-6 flex-wrap ga-3">
      <div><h1>Comunicaciones de renovación</h1><p class="text-medium-emphasis">Seguimiento de avisos enviados a clientes y sus respuestas.</p></div>
      <div class="d-flex ga-2"><v-btn variant="outlined" prepend-icon="mdi-refresh" :loading="cargando" @click="cargar">Actualizar</v-btn><v-btn color="primary" prepend-icon="mdi-email-plus" @click="abrirEnvio">Enviar aviso manual</v-btn></div>
    </div>
    <v-alert v-if="error" type="error" variant="tonal" class="mb-4" closable @click:close="error = ''">{{ error }}</v-alert>
    <v-alert v-if="exito" type="success" variant="tonal" class="mb-4" closable @click:close="exito = ''">{{ exito }}</v-alert>

    <v-row class="mb-3">
      <v-col v-for="dato in [{ titulo: 'Enviados hoy', valor: resumen.enviadosHoy }, { titulo: 'Errores hoy', valor: resumen.erroresHoy }, { titulo: 'Pendientes de respuesta', valor: resumen.pendientesRespuesta }, { titulo: 'Dominios aceptados', valor: resumen.aceptados }, { titulo: 'Dominios rechazados', valor: resumen.rechazados }, { titulo: 'Renovados hoy', valor: resumen.renovacionesRealizadasHoy }]" :key="dato.titulo" cols="12" sm="6" md="4" lg="2">
        <v-card variant="tonal" class="pa-3 h-100"><div class="text-medium-emphasis text-body-2">{{ dato.titulo }}</div><div class="text-h4 font-weight-bold mt-2">{{ dato.valor ?? 0 }}</div></v-card>
      </v-col>
    </v-row>

    <v-card>
      <v-card-title class="d-flex align-center flex-wrap ga-3">
        Historial de comunicaciones<v-spacer />
        <v-text-field v-model="filtroTexto" density="compact" variant="outlined" label="Buscar cliente o dominio" hide-details clearable style="max-width: 230px" />
        <v-select v-model="filtroCliente" :items="clientes" item-title="nombre" item-value="id" label="Cliente" density="compact" variant="outlined" hide-details clearable style="max-width: 190px" @update:model-value="cargar" />
        <v-select v-model="filtroEstado" :items="[{ title: 'Todos los estados', value: '' }, ...estados.map((estado) => ({ title: nombreEstado(estado), value: estado }))]" density="compact" variant="outlined" hide-details style="max-width: 200px" @update:model-value="cargar" />
        <v-text-field v-model="desde" type="date" label="Desde" density="compact" variant="outlined" hide-details style="max-width: 165px" @update:model-value="cargar" />
        <v-text-field v-model="hasta" type="date" label="Hasta" density="compact" variant="outlined" hide-details style="max-width: 165px" @update:model-value="cargar" />
      </v-card-title>
      <v-progress-linear v-if="cargando" indeterminate />
      <v-table>
        <thead><tr><th>Cliente</th><th>Fecha</th><th>Tipo / umbral</th><th>Dominios</th><th>Respuesta</th><th>Estado</th><th /></tr></thead>
        <tbody>
          <tr v-for="aviso in filtrados" :key="aviso.id">
            <td><b>{{ aviso.clienteNombre }}</b><div class="text-caption text-medium-emphasis">{{ aviso.emailDestino }}</div></td>
            <td>{{ fecha(aviso.fechaEnvio || aviso.fechaCreacion) }}<div class="text-caption">Caduca: {{ fecha(aviso.fechaExpiracionToken) }}</div></td>
            <td>{{ aviso.tipo }}<div class="text-caption">{{ aviso.umbral ? `${aviso.umbral} días` : 'Sin umbral' }}</div></td>
            <td><div v-for="dominio in aviso.dominios" :key="dominio.id">{{ dominio.nombreDominio }} <span v-if="dominio.umbral" class="text-caption text-medium-emphasis">({{ dominio.umbral }} días)</span></div></td>
            <td><span class="text-success">{{ aviso.aceptados }} aceptados</span><br><span class="text-error">{{ aviso.rechazados }} rechazados</span><br>{{ aviso.pendientes }} pendientes</td>
            <td><v-chip size="small" :color="colorEstado(aviso.estado)">{{ nombreEstado(aviso.estado) }}</v-chip><div v-if="aviso.mensajeError" class="text-caption text-error">{{ aviso.mensajeError }}</div></td>
            <td><v-btn v-if="['ENVIADO', 'ERROR', 'RESPONDIDO', 'EXPIRADO'].includes(aviso.estado)" icon="mdi-email-sync" variant="text" size="small" title="Generar enlace nuevo y reenviar" @click="reenviar(aviso)" /></td>
          </tr>
          <tr v-if="!cargando && !filtrados.length"><td colspan="7" class="text-center pa-6">No hay comunicaciones que mostrar.</td></tr>
        </tbody>
      </v-table>
    </v-card>

    <v-dialog v-model="dialogoEnvio" max-width="650">
      <v-card><v-card-title>Enviar aviso manual</v-card-title><v-divider />
        <v-card-text>
          <v-select v-model="clienteId" :items="clientes" item-title="nombre" item-value="id" label="Cliente" variant="outlined" @update:model-value="seleccionados = []" />
          <v-select v-model="seleccionados" :items="dominiosCliente" item-title="nombreDominio" item-value="id" label="Dominios incluidos" variant="outlined" multiple chips />
          <v-select v-model="umbral" :items="[{ title: 'Sin umbral', value: null }, { title: '30 días', value: 30 }, { title: '15 días', value: 15 }, { title: '5 días', value: 5 }, { title: '1 día', value: 1 }]" label="Umbral informativo" variant="outlined" />
          <v-alert type="info" variant="tonal">Se generará un enlace nuevo. Si hay otro aviso activo para estos dominios, quedará sustituido cuando el correo nuevo se envíe correctamente.</v-alert>
        </v-card-text>
        <v-card-actions><v-spacer /><v-btn variant="text" :disabled="enviando" @click="dialogoEnvio = false">Cancelar</v-btn><v-btn color="primary" :loading="enviando" :disabled="!clienteId || !seleccionados.length" @click="enviarManual">Enviar correo</v-btn></v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

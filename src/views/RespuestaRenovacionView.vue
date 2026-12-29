<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import api from '@/services/api'

const route = useRoute()
const token = computed(() => String(route.query.token || ''))
const aviso = ref(null)
const seleccionados = ref([])
const cargando = ref(false)
const enviando = ref(false)
const error = ref('')
const completado = ref(false)

async function cargar() {
  error.value = ''
  aviso.value = null
  if (!token.value) {
    error.value = 'El enlace no incluye un token de renovación válido.'
    return
  }
  cargando.value = true
  try {
    const { data } = await api.get('/api/renovaciones/validar', { params: { token: token.value } })
    aviso.value = data
    if (data.resultado === 'VALIDO') seleccionados.value = data.dominios.map((dominio) => dominio.id)
  } catch (e) {
    error.value = e.response?.data?.message || 'No se ha podido validar el enlace. Comprueba tu conexión e inténtalo de nuevo.'
  } finally {
    cargando.value = false
  }
}

async function confirmar() {
  enviando.value = true
  error.value = ''
  try {
    await api.post('/api/renovaciones/confirmar', { token: token.value, dominios: seleccionados.value })
    completado.value = true
  } catch (e) {
    error.value = e.response?.data?.message || 'No se ha podido guardar tu respuesta. Puede que el enlace haya caducado o ya se haya utilizado.'
  } finally {
    enviando.value = false
  }
}

onMounted(cargar)
</script>

<template>
  <v-container class="py-10" style="max-width: 760px">
    <v-card class="pa-6 pa-md-8" rounded="lg">
      <div class="text-center mb-6"><h1 class="text-h4">Solicitud de renovación</h1><p class="text-medium-emphasis mt-2">Confirma qué dominios deseas renovar.</p></div>
      <v-progress-linear v-if="cargando" indeterminate />
      <v-alert v-if="error" type="error" variant="tonal" class="mb-4" closable @click:close="error = ''">{{ error }}</v-alert>
      <template v-if="!cargando && !error && completado"><v-alert type="success" variant="tonal">Tu respuesta se ha registrado correctamente. Gracias.</v-alert></template>
      <template v-else-if="!cargando && !error && aviso?.resultado === 'VALIDO'">
        <p class="mb-4">Hola {{ aviso.clienteNombre }}, selecciona los dominios que deseas renovar. Los que dejes sin seleccionar se registrarán como rechazados.</p>
        <v-list lines="two" border rounded="lg" class="mb-5">
          <v-list-item v-for="dominio in aviso.dominios" :key="dominio.id" :title="dominio.nombreDominio" :subtitle="`Fecha de expiración: ${dominio.fechaExpiracion || 'No indicada'}`">
            <template #prepend><v-checkbox-btn v-model="seleccionados" :value="dominio.id" :aria-label="`Renovar ${dominio.nombreDominio}`" /></template>
          </v-list-item>
        </v-list>
        <v-alert type="info" variant="tonal" class="mb-4">Esta respuesta indica tu intención de renovar. La renovación efectiva la realizará posteriormente Solunet.</v-alert>
        <v-alert v-if="!seleccionados.length" type="warning" variant="tonal" class="mb-4">No has seleccionado dominios. Al enviar, se registrarán todos como rechazados.</v-alert>
        <div class="d-flex justify-end"><v-btn color="primary" :loading="enviando" :disabled="enviando" @click="confirmar">Enviar respuesta</v-btn></div>
      </template>
      <v-alert v-else-if="!cargando && aviso?.resultado === 'EXPIRADO'" type="warning" variant="tonal">Este enlace ha caducado. Contacta con Solunet para recibir uno nuevo.</v-alert>
      <v-alert v-else-if="!cargando && aviso?.resultado === 'USADO'" type="info" variant="tonal">Este enlace ya se ha utilizado o ha sido sustituido por uno nuevo.</v-alert>
      <v-alert v-else-if="!cargando && aviso" type="error" variant="tonal">El enlace no es válido. Comprueba que has abierto el enlace completo del correo.</v-alert>
    </v-card>
  </v-container>
</template>

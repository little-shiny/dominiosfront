<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useRouter } from 'vue-router'

import dominioService from '@/services/dominioService'
import clienteService from '@/services/clienteService'

import StatusChip from '@/components/StatusChip.vue'

const props = defineProps({
    id: {
        type: String,
        default: null
    }
})

const router = useRouter()

const formulario = reactive({
    nombreDominio: '',
    clienteId: null,
    registrador: null,
    fechaExpiracion: null,
    estado: 'ACTIVO',
    estadoRenovacion: 'SIN_RENOVACION'
})

const clientes = ref([])

const cargando = ref(false)
const cargandoInicial = ref(false)

const error = ref(null)
const aviso = ref(null)

const formularioRef = ref(null)

const modoEdicion = computed(() => !!props.id)

const titulo = computed(() =>
    modoEdicion.value ? 'Editar dominio' : 'Nuevo dominio'
)

const registradores = [
    'DOMITECA',
    'GANDI',
    'NOMINALIA',
    'OTRO'
]

const estados = [
    'ACTIVO',
    'AVISO_ENVIADO',
    'EXPIRADO_SIN_RESPUESTA',
    'BAJA'
]

const estadosRenovacion = [
    'SIN_RENOVACION',
    'PENDIENTE_RENOVACION',
    'RENOVADO',
    'RECHAZADO'
]

const reglas = {
    obligatorio: value =>
        (value !== null && value !== undefined && String(value).trim() !== '')
        || 'Este campo es obligatorio'
}

watch(
    () => props.id,
    cargarDatos,
    { immediate: true }
)

async function cargarDatos() {
    cargandoInicial.value = true
    error.value = null

    try {
        // Cargar clientes disponibles
        clientes.value = await clienteService.obtenerTodos()

        if (modoEdicion.value) {
            // Obtener dominio
            const dominio = await dominioService.obtenerPorId(props.id)

            Object.assign(formulario, {
                nombreDominio: dominio.nombreDominio || '',
                clienteId: dominio.clienteId ?? dominio.cliente?.id ?? null,
                registrador: dominio.registrador || null,
                fechaExpiracion: dominio.fechaExpiracion
                    ? dominio.fechaExpiracion.substring(0, 10)
                    : null,
                estado: dominio.estado || 'ACTIVO',
                estadoRenovacion: dominio.estadoRenovacion || 'SIN_RENOVACION'
            })
        } else {
            Object.assign(formulario, {
                nombreDominio: '',
                clienteId: null,
                registrador: null,
                fechaExpiracion: null,
                estado: 'ACTIVO',
                estadoRenovacion: 'SIN_RENOVACION'
            })
        }

    } catch (err) {
        console.error('Error cargando dominio:', err)
        error.value = 'No se han podido cargar los datos del dominio.'
    } finally {
        cargandoInicial.value = false
    }
}

async function guardar() {
    error.value = null
    aviso.value = null

    const { valid } = await formularioRef.value.validate()

    if (!valid) return

    cargando.value = true

    try {
        const datos = {
            nombreDominio: formulario.nombreDominio.trim().toLowerCase(),
            clienteId: formulario.clienteId,
            registrador: formulario.registrador,
            fechaExpiracion: formulario.fechaExpiracion || null,
            estado: formulario.estado,
            estadoRenovacion: formulario.estadoRenovacion
        }

        if (modoEdicion.value) {
            await dominioService.actualizar(props.id, datos)
        } else {
            await dominioService.crear(datos)
        }

        router.push({ name: 'Dominios' })

    } catch (err) {
        console.error('Error guardando dominio:', err)

        error.value = err.response?.data?.message
            || 'No se ha podido guardar el dominio.'

    } finally {
        cargando.value = false
    }
}

function cancelar() {
    router.push({ name: 'Dominios' })
}
</script>

<template>
    <div class="page-container">

        <!-- Cabecera -->
        <div class="mb-6">

            <v-btn
                variant="text"
                prepend-icon="mdi-arrow-left"
                class="mb-3"
                @click="cancelar"
            >
                Volver a dominios
            </v-btn>

            <h1>{{ titulo }}</h1>

            <p class="text-medium-emphasis">
                {{ modoEdicion
                    ? 'Modifica la información del dominio registrado.'
                    : 'Registra un nuevo dominio y asígnalo a un cliente.'
                }}
            </p>

        </div>

        <!-- Cargando -->
        <v-progress-linear
            v-if="cargandoInicial"
            indeterminate
            color="primary"
            class="mb-4"
        />

        <!-- Errores -->
        <v-alert
            v-if="error"
            type="error"
            variant="tonal"
            closable
            class="mb-4"
            @click:close="error = null"
        >
            {{ error }}
        </v-alert>

        <!-- Formulario -->
        <v-form
            v-if="!cargandoInicial"
            ref="formularioRef"
            @submit.prevent="guardar"
        >

            <!-- Información del dominio -->
            <v-card class="mb-6" rounded="lg">

                <v-card-title class="pa-5">
                    <div class="d-flex align-center ga-3">
                        <v-icon color="primary">
                            mdi-web
                        </v-icon>

                        Información del dominio
                    </div>
                </v-card-title>

                <v-divider />

                <v-card-text class="pa-5">

                    <v-row>

                        <!-- Nombre -->
                        <v-col cols="12" md="6">
                            <v-text-field
                                v-model="formulario.nombreDominio"
                                label="Nombre del dominio"
                                placeholder="ejemplo.com"
                                variant="outlined"
                                :rules="[reglas.obligatorio]"
                                required
                            />
                        </v-col>

                        <!-- Cliente -->
                        <v-col cols="12" md="6">
                            <v-autocomplete
                                v-model="formulario.clienteId"
                                label="Cliente asociado"
                                :items="clientes"
                                item-title="nombre"
                                item-value="id"
                                variant="outlined"
                                :rules="[reglas.obligatorio]"
                                no-data-text="No hay clientes disponibles"
                                clearable
                                required
                            />
                        </v-col>

                        <!-- Registrador -->
                        <v-col cols="12" md="6">
                            <v-select
                                v-model="formulario.registrador"
                                label="Registrador"
                                :items="registradores"
                                variant="outlined"
                                :rules="[reglas.obligatorio]"
                                required
                            />
                        </v-col>

                        <!-- Fecha -->
                        <v-col cols="12" md="6">
                            <v-text-field
                                v-model="formulario.fechaExpiracion"
                                label="Fecha de expiración"
                                type="date"
                                variant="outlined"
                            />
                        </v-col>

                    </v-row>

                </v-card-text>

            </v-card>

            <!-- Estado del dominio -->
            <v-card rounded="lg">

                <v-card-title class="pa-5">
                    <div class="d-flex align-center ga-3">
                        <v-icon color="primary">
                            mdi-clipboard-check-outline
                        </v-icon>

                        Estado del dominio
                    </div>
                </v-card-title>

                <v-divider />

                <v-card-text class="pa-5">

                    <v-row>

                        <v-col cols="12" md="6">
                            <v-select
                                v-model="formulario.estado"
                                label="Estado"
                                :items="estados"
                                variant="outlined"
                                :rules="[reglas.obligatorio]"
                            />

                            <div class="mt-2">
                                <span class="text-medium-emphasis text-caption">
                                    Vista previa:
                                </span>

                                <StatusChip :status="formulario.estado" />
                            </div>
                        </v-col>

                        <v-col cols="12" md="6">
                            <v-select
                                v-model="formulario.estadoRenovacion"
                                label="Estado de renovación"
                                :items="estadosRenovacion"
                                variant="outlined"
                                :rules="[reglas.obligatorio]"
                            />

                            <div class="mt-2">
                                <span class="text-medium-emphasis text-caption">
                                    Vista previa:
                                </span>

                                <StatusChip :status="formulario.estadoRenovacion" />
                            </div>
                        </v-col>

                    </v-row>

                </v-card-text>

            </v-card>

            <!-- Acciones -->
            <div class="d-flex justify-end ga-3 mt-6">

                <v-btn
                    variant="outlined"
                    :disabled="cargando"
                    @click="cancelar"
                >
                    Cancelar
                </v-btn>

                <v-btn
                    color="primary"
                    prepend-icon="mdi-content-save"
                    type="submit"
                    :loading="cargando"
                >
                    {{ modoEdicion ? 'Guardar cambios' : 'Crear dominio' }}
                </v-btn>

            </div>

        </v-form>

    </div>
</template>
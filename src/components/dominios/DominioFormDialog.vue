<!-- Diálogo para crear y editar dominios -->
<script setup>
import { reactive, watch } from 'vue'

const props = defineProps({
    modelValue: {
        type: Boolean,
        default: false
    },
    dominio: {
        type: Object,
        default: null
    },
    modoEdicion: {
        type: Boolean,
        default: false
    },
    loading: {
        type: Boolean,
        default: false
    }
})

const emit = defineEmits([
    'update:modelValue',
    'submit'
])

const formulario = reactive({
    nombreDominio: '',
    registrador: null,
    fechaExpiracion: null,
    estado: 'ACTIVO',
    estadoRenovacion: 'SIN_RENOVACION'
})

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
    obligatorio: value => !!value || 'Este campo es obligatorio'
}

// Inicializar formulario al abrir el diálogo
watch(
    () => [props.modelValue, props.dominio, props.modoEdicion],
    ([abierto]) => {
        if (!abierto) return

        if (props.modoEdicion && props.dominio) {
            Object.assign(formulario, {
                nombreDominio: props.dominio.nombreDominio || '',
                registrador: props.dominio.registrador || null,
                fechaExpiracion: props.dominio.fechaExpiracion || null,
                estado: props.dominio.estado || 'ACTIVO',
                estadoRenovacion:
                    props.dominio.estadoRenovacion || 'SIN_RENOVACION'
            })
        } else {
            Object.assign(formulario, {
                nombreDominio: '',
                registrador: null,
                fechaExpiracion: null,
                estado: 'ACTIVO',
                estadoRenovacion: 'SIN_RENOVACION'
            })
        }
    },
    { immediate: true }
)

function cerrar() {
    if (props.loading) return

    emit('update:modelValue', false)
}

function guardar() {
    const nombre = formulario.nombreDominio.trim().toLowerCase()

    if (!nombre || !formulario.registrador || props.loading) {
        return
    }

    emit('submit', {
        id: props.modoEdicion ? props.dominio?.id : null,
        nombreDominio: nombre,
        registrador: formulario.registrador,
        fechaExpiracion: formulario.fechaExpiracion || null,
        estado: formulario.estado,
        estadoRenovacion: formulario.estadoRenovacion
    })
}
</script>

<template>
    <v-dialog :model-value="modelValue" max-width="650" persistent
        @update:model-value="emit('update:modelValue', $event)">
        <v-card rounded="lg">
            <v-card-title class="pa-5">
                <div class="d-flex align-center ga-3">
                    <v-icon color="primary">
                        {{ modoEdicion ? 'mdi-pencil-outline' : 'mdi-web-plus' }}
                    </v-icon>

                    {{ modoEdicion ? 'Editar dominio' : 'Añadir dominio' }}
                </div>
            </v-card-title>

            <v-divider />

            <v-card-text class="pa-5">
                <v-form @submit.prevent="guardar">
                    <v-row>
                        <v-col cols="12">
                            <v-text-field v-model="formulario.nombreDominio" label="Nombre del dominio"
                                placeholder="ejemplo.com" variant="outlined" :rules="[reglas.obligatorio]" required />
                        </v-col>

                        <v-col cols="12" md="6">
                            <v-select v-model="formulario.registrador" label="Registrador" :items="registradores"
                                variant="outlined" :rules="[reglas.obligatorio]" required />
                        </v-col>

                        <v-col cols="12" md="6">
                            <v-text-field v-model="formulario.fechaExpiracion" label="Fecha de expiración" type="date"
                                variant="outlined" />
                        </v-col>

                        <v-col cols="12" md="6">
                            <v-select v-model="formulario.estado" label="Estado" :items="estados" variant="outlined"
                                :rules="[reglas.obligatorio]" />
                        </v-col>

                        <v-col cols="12" md="6">
                            <v-select v-model="formulario.estadoRenovacion" label="Estado de renovación"
                                :items="estadosRenovacion" variant="outlined" />
                        </v-col>
                    </v-row>

                    <div class="d-flex justify-end ga-3 mt-4">
                        <v-btn variant="outlined" :disabled="loading" @click="cerrar">
                            Cancelar
                        </v-btn>

                        <v-btn color="primary" type="submit" :loading="loading" :prepend-icon="modoEdicion
                            ? 'mdi-content-save'
                            : 'mdi-plus'">
                            {{ modoEdicion ? 'Guardar cambios' : 'Añadir dominio' }}
                        </v-btn>
                    </div>
                </v-form>
            </v-card-text>
        </v-card>
    </v-dialog>
</template>
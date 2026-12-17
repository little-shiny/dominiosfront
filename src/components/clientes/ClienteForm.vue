<!-- Formulario principal con datos de cliente y tabla de dominios asociados -->
<script setup>
import { reactive, ref, watch, computed } from 'vue'
import StatusChip from '@/components/StatusChip.vue'
import DominioFormDialog from '@/components/dominios/DominioFormDialog.vue'

const props = defineProps({
    cliente: {
        type: Object,
        default: () => ({
            nombre: '',
            email: ''
        })
    },
    dominios: {
        type: Array,
        default: () => []
    },
    dominiosPendientes: {
        type: Array,
        default: () => []
    },
    loading: {
        type: Boolean,
        default: false
    },
    modoEdicion: {
        type: Boolean,
        default: false
    }
})

const emit = defineEmits([
    'submit',
    'cancel',
    'add-domain',
    'edit-domain',
    'remove-domain'
])

const formulario = reactive({
    nombre: '',
    email: ''
})

watch(
    () => props.cliente,
    (cliente) => {
        formulario.nombre = cliente?.nombre ?? ''
        formulario.email = cliente?.email ?? ''
    },
    { immediate: true }
)

const hayCambios = computed(() => {
    return (
        formulario.nombre.trim() !== (props.cliente?.nombre ?? '').trim() ||
        formulario.email.trim() !== (props.cliente?.email ?? '').trim()
    )
})

const reglas = {
    obligatorio: value => !!value?.trim() || 'Este campo es obligatorio',
    email: value => {
        if (!value) return 'El email es obligatorio'
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
            || 'Introduce un email válido'
    }
}

async function guardar() {
    if (!formulario.nombre.trim()) {
        return
    }

    if (!formulario.email.trim() ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formulario.email)) {
        return
    }

    emit('submit', { ...formulario })
}

</script>

<template>
    <v-form @submit.prevent="guardar">
        <div>
            <!-- Datos del cliente -->
            <v-card class="mb-6" rounded="lg">
                <v-card-title class="pa-5">
                    <div class="d-flex align-center ga-3">
                        <v-icon color="primary">mdi-account-outline</v-icon>
                        Datos del cliente
                    </div>
                </v-card-title>

                <v-divider />

                <v-card-text class="pa-5">
                    <v-row>
                        <v-col cols="12" md="6">
                            <v-text-field v-model="formulario.nombre" label="Nombre del cliente"
                                placeholder="Nombre o razón social" variant="outlined" :rules="[reglas.obligatorio]"
                                required />
                        </v-col>

                        <v-col cols="12" md="6">
                            <v-text-field v-model="formulario.email" label="Email" placeholder="correo@empresa.com"
                                variant="outlined" :rules="[reglas.email]" required />
                        </v-col>
                    </v-row>

                    <v-alert v-if="modoEdicion" type="info" variant="tonal" density="compact">
                        Desde esta pantalla puedes gestionar los dominios del cliente.
                    </v-alert>
                </v-card-text>
            </v-card>

            <!-- Dominios -->
            <v-card rounded="lg">
                <v-card-title class="pa-5">
                    <div class="d-flex align-center justify-space-between">
                        <div class="d-flex align-center ga-3">
                            <v-icon color="primary">mdi-web</v-icon>
                            Dominios asociados

                            <v-chip size="small" color="primary" variant="tonal">
                                {{ dominios.length + dominiosPendientes.length }}
                            </v-chip>
                        </div>

                        <v-btn color="primary" prepend-icon="mdi-plus" @click="emit('add-domain')">
                            Añadir dominio
                        </v-btn>
                    </div>
                </v-card-title>

                <v-divider />

                <div v-if="dominios.length || dominiosPendientes.length">
                    <v-table>
                        <thead>
                            <tr>
                                <th>Dominio</th>
                                <th>Registrador</th>
                                <th>Expiración</th>
                                <th>Estado</th>
                                <th>Renovación</th>
                                <th class="text-end">Acciones</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr v-for="dominio in dominios" :key="dominio.id">
                                <td class="font-weight-medium">
                                    {{ dominio.nombreDominio }}
                                </td>

                                <td>{{ dominio.registrador }}</td>

                                <td>{{ dominio.fechaExpiracion || 'Sin fecha' }}</td>

                                <td>
                                    <StatusChip :status="dominio.estado" />
                                </td>

                                <td>
                                    <StatusChip :status="dominio.estadoRenovacion" />
                                </td>

                                <td class="text-end">
                                    <div class="d-flex align-center justify-end ga-2">
                                        <v-chip size="x-small" color="success" variant="tonal">
                                            Guardado
                                        </v-chip>

                                        <v-btn icon="mdi-pencil-outline" size="small" variant="text" color="primary"
                                            title="Editar dominio" @click="emit('edit-domain', dominio)" />
                                    </div>
                                </td>
                            </tr>

                            <tr v-for="dominio in dominiosPendientes" :key="dominio.temporalId">
                                <td class="font-weight-medium">
                                    {{ dominio.nombreDominio }}
                                </td>

                                <td>{{ dominio.registrador }}</td>

                                <td>{{ dominio.fechaExpiracion || 'Sin fecha' }}</td>

                                <td>
                                    <StatusChip :status="dominio.estado" />
                                </td>

                                <td>
                                    <StatusChip :status="dominio.estadoRenovacion" />
                                </td>

                                <td class="text-end">
                                    <div class="d-flex align-center justify-end ga-2">
                                        <v-chip size="x-small" color="warning" variant="tonal">
                                            Pendiente
                                        </v-chip>

                                        <v-btn icon="mdi-pencil-outline" size="small" variant="text" color="primary"
                                            title="Editar dominio" @click="emit('edit-domain', dominio)" />

                                        <v-btn icon="mdi-delete-outline" size="small" variant="text" color="error"
                                            @click="emit('remove-domain', dominio.temporalId)" />
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </v-table>
                </div>

                <v-card-text v-else class="text-center pa-10">
                    <v-icon size="45" color="grey-lighten-1">
                        mdi-web-plus
                    </v-icon>

                    <p class="text-medium-emphasis mt-3">
                        Este cliente todavía no tiene dominios.
                    </p>

                    <v-btn color="primary" variant="text" prepend-icon="mdi-plus" class="mt-2"
                        @click="emit('add-domain')">
                        Añadir primer dominio
                    </v-btn>
                </v-card-text>
            </v-card>

            <!-- Acciones -->
                <div v-if="!modoEdicion || hayCambios" class="d-flex justify-end ga-3 mt-6">
                    <v-btn variant="outlined" @click="emit('cancel')">
                        Cancelar
                    </v-btn>

                    <v-btn color="primary" prepend-icon="mdi-content-save" :loading="loading" @click="guardar">
                        {{ modoEdicion ? 'Guardar cambios' : 'Guardar cliente' }}
                    </v-btn>
                </div>
        </div>
    </v-form>
</template>
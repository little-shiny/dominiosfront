<!-- Componente que coordina la creación y la edición de los dominios y clientes -->
<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import ClienteForm from '@/components/clientes/ClienteForm.vue'
import DominioFormDialog from '@/components/dominios/dominioFormDialog.vue'

import clienteService from '@/services/clienteService'
import dominioService from '@/services/dominioService'

const route = useRoute()
const router = useRouter()

const cliente = ref({
    nombre: '',
    email: ''
})

const dominios = ref([])
const dominiosPendientes = ref([])

const dominioSeleccionado = ref(null)
const modoEdicionDominio = ref(false)

const dialogDominio = ref(false)

const cargando = ref(false)
const cargandoCliente = ref(false)

const error = ref(null)
const aviso = ref(null)

const props = defineProps({
    id: {
        type: String,
        default: null
    }
})

const clienteId = computed(() => props.id ? Number(props.id) : null)

const modoEdicion = computed(() => !!clienteId.value)

onMounted(() => {
    cargarCliente()
})

async function cargarCliente() {
    if (!clienteId.value) return

    cargandoCliente.value = true

    try {
        const data = await clienteService.obtenerPorId(clienteId.value)

        cliente.value = {
            nombre: data.nombre,
            email: data.email
        }

        dominios.value = data.dominios || []
    } catch (err) {
        console.error(err)
        error.value = 'No se ha podido cargar el cliente.'
    } finally {
        cargandoCliente.value = false
    }
}

// function agregarDominio(dominio) {
//     const existe = [
//         ...dominios.value,
//         ...dominiosPendientes.value
//     ].some(item =>
//         item.nombreDominio.toLowerCase() === dominio.nombreDominio.toLowerCase()
//     )

//     if (existe) {
//         error.value = 'Este dominio ya está asociado al cliente.'
//         return
//     }

//     error.value = null

//     guardarDominio(dominio)
// }

async function guardarDominio(dominio) {
    cargando.value = true
    error.value = null

    try {
        if (modoEdicionDominio.value) {
            await dominioService.actualizar(
                dominioSeleccionado.value.id,
                {
                    nombreDominio: dominio.nombreDominio,
                    clienteId: clienteId.value,
                    estado: dominio.estado,
                    estadoRenovacion: dominio.estadoRenovacion,
                    fechaExpiracion: dominio.fechaExpiracion,
                    registrador: dominio.registrador
                }
            )

            aviso.value = 'Dominio actualizado correctamente.'

        } else if (modoEdicion.value) {
            await dominioService.crear({
                ...dominio,
                clienteId: clienteId.value
            })

            aviso.value = 'Dominio añadido correctamente.'

        } else {
            dominiosPendientes.value.push({
                ...dominio,
                temporalId: crypto.randomUUID()
            })

            dialogDominio.value = false
            return
        }

        await cargarCliente()

        dialogDominio.value = false
        dominioSeleccionado.value = null
        modoEdicionDominio.value = false

    } catch (err) {
        console.error(err)

        error.value = err.response?.data?.message
            || 'No se ha podido guardar el dominio.'

    } finally {
        cargando.value = false
    }
}

function eliminarDominioPendiente(temporalId) {
    dominiosPendientes.value = dominiosPendientes.value.filter(
        dominio => dominio.temporalId !== temporalId
    )
}

function cancelar() {
    router.push({ name: 'Clientes' })
}

async function guardarCliente(datosCliente) {
    cargando.value = true
    error.value = null
    aviso.value = null

    try {
        if (modoEdicion.value) {
            await clienteService.actualizar(
                clienteId.value,
                datosCliente
            )

            aviso.value = 'Cliente actualizado correctamente.'

            router.push({ name: 'Clientes' })

        } else {
            const nuevoCliente = await clienteService.crear(datosCliente)

            const id = nuevoCliente.id

            // Guardar los dominios pendientes antes de volver
            const pendientes = [...dominiosPendientes.value]
            const fallidos = []

            for (const dominio of pendientes) {
                try {
                    await dominioService.crear({
                        nombreDominio: dominio.nombreDominio,
                        clienteId: id,
                        estado: dominio.estado,
                        estadoRenovacion: dominio.estadoRenovacion,
                        fechaExpiracion: dominio.fechaExpiracion,
                        registrador: dominio.registrador
                    })
                } catch (err) {
                    console.error('Error guardando dominio:', dominio, err)
                    fallidos.push(dominio)
                }
            }

            if (fallidos.length) {
                error.value = `El cliente se ha creado correctamente, pero ${fallidos.length} dominio(s) no se han podido guardar.`
                dominiosPendientes.value = fallidos
                return
            }

            router.push({ name: 'Clientes' })
        }

    } catch (err) {
        console.error('Error al guardar el cliente:', err)

        error.value = err.response?.data?.message
            || 'No se ha podido guardar el cliente.'

    } finally {
        cargando.value = false
    }
}

function abrirNuevoDominio() {
    dominioSeleccionado.value = null
    modoEdicionDominio.value = false
    dialogDominio.value = true
}

function abrirEdicionDominio(dominio) {
    dominioSeleccionado.value = { ...dominio }
    modoEdicionDominio.value = true
    dialogDominio.value = true
}
</script>

<template>

  <div style="padding: 30px; background: yellow; color: black;">
    <h1>ESTOY EN CLIENTE FORM VIEW</h1>
    <p>Identificador: {{ route.params.id }}</p>
  </div>

  <!-- Resto de tu contenido -->

    <div class="page-container">
        <div class="mb-6">
            <v-btn variant="text" prepend-icon="mdi-arrow-left" class="mb-3" @click="cancelar">
                Volver a clientes
            </v-btn>

            <h1>
                {{ modoEdicion ? 'Editar cliente' : 'Nuevo cliente' }}
            </h1>

            <p class="text-medium-emphasis">
                {{ modoEdicion
                    ? 'Consulta el cliente y gestiona sus dominios.'
                    : 'Registra un cliente y añade sus dominios.'
                }}
            </p>
        </div>

        <v-progress-linear v-if="cargandoCliente" indeterminate color="primary" class="mb-4" />

        <v-alert v-if="error" type="error" variant="tonal" closable class="mb-4" @click:close="error = null">
            {{ error }}
        </v-alert>

        <v-alert v-if="aviso" type="success" variant="tonal" closable class="mb-4" @click:close="aviso = null">
            {{ aviso }}
        </v-alert>

        <ClienteForm v-if="!cargandoCliente" :cliente="cliente" :dominios="dominios"
            :dominios-pendientes="dominiosPendientes" :loading="cargando" :modo-edicion="modoEdicion"
            @submit="guardarCliente" @cancel="cancelar" @add-domain="abrirNuevoDominio"
            @edit-domain="abrirEdicionDominio" @remove-domain="eliminarDominioPendiente" />

        <DominioFormDialog v-model="dialogDominio" :dominio="dominioSeleccionado" :modo-edicion="modoEdicionDominio"
            :loading="cargando" @submit="guardarDominio" />
    </div>
</template>
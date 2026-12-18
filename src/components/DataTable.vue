<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
    headers: {
        type: Array,
        required: true
    },
    items: {
        type: Array,
        default: () => []
    },
    loading: {
        type: Boolean,
        default: false
    },
    itemValue: {
        type: String,
        default: 'id'
    },
    searchPlaceholder: {
        type: String,
        default: 'Buscar...'
    },
    noDataText: {
        type: String,
        default: 'No hay registros disponibles'
    },
    showSearch: {
        type: Boolean,
        default: true
    },
    showPagination: {
        type: Boolean,
        default: true
    },
    itemsPerPage: {
        type: Number,
        default: 10
    },
    itemsPerPageOptions: {
        type: Array,
        default: () => [10, 25, 50]
    }
})

const search = ref('')
const pagina = ref(1)
const filasPorPagina = ref(props.itemsPerPage)

watch(search, () => {
    pagina.value = 1
})

watch(() => props.items, () => {
    pagina.value = 1
})

watch(() => props.itemsPerPage, (nuevoValor) => {
    filasPorPagina.value = nuevoValor
    pagina.value = 1
})
</script>

<template>
    <div class="data-table">
        <div v-if="showSearch" class="d-flex align-center justify-space-between pa-4">
            <v-text-field v-model="search" :placeholder="searchPlaceholder" prepend-inner-icon="mdi-magnify"
                variant="outlined" density="compact" hide-details clearable max-width="350" />
        </div>

        <v-data-table :headers="headers" :items="items" :loading="loading" :search="search" :page="pagina"
            :items-per-page="filasPorPagina" :items-per-page-options="itemsPerPageOptions"
            :hide-default-footer="!showPagination" :no-data-text="noDataText" :item-value="itemValue" hover
            class="data-table-content" @update:page="pagina = $event" @update:items-per-page="filasPorPagina = $event">
            <!-- Columnas personalizables, excepto acciones -->
            <template v-for="header in headers.filter(h => h.key && h.key !== 'acciones')"
                #[`item.${header.key}`]="slotProps">
                <slot :name="`item.${header.key}`" v-bind="{
                    ...slotProps,
                    item: slotProps.item?.raw ?? slotProps.item
                }">
                    {{ (slotProps.item?.raw ?? slotProps.item)?.[header.key] ?? '' }}
                </slot>
            </template>

            <!-- Acciones -->
            <template #[`item.acciones`]="slotProps">
                <slot name="item.acciones" v-bind="{
                    ...slotProps,
                    item: slotProps.item?.raw ?? slotProps.item
                }" />
            </template>
        </v-data-table>
    </div>
</template>

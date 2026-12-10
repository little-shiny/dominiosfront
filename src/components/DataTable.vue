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

</script>

<template>
  <div class="data-table">

    <!-- Búsqueda -->
    <div
      v-if="showSearch"
      class="d-flex align-center justify-space-between pa-4"
    >
      <v-text-field
        v-model="search"
        :placeholder="searchPlaceholder"
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        density="compact"
        hide-details
        clearable
        max-width="350"
      />
    </div>

    <!-- Tabla -->
    <v-data-table
      :headers="headers"
      :items="items"
      :loading="loading"
      :search="search"
      :page="pagina"
      :items-per-page="filasPorPagina"
      :items-per-page-options="itemsPerPageOptions"
      :hide-default-footer="!showPagination"
      :no-data-text="noDataText"
      item-value="id"
      hover
      class="data-table-content"
      @update:page="pagina = $event"
      @update:items-per-page="filasPorPagina = $event"
    >

      <!-- Permitir personalizar las columnas -->
      <template
        v-for="header in headers"
        #[`item.${header.key}`]="slotProps"
      >
        <slot
          :name="`item.${header.key}`"
          v-bind="slotProps"
        >
          {{ slotProps.item[header.key] }}
        </slot>
      </template>

      <!-- Acciones adicionales -->
      <template #item.acciones="slotProps">
        <slot
          name="item.acciones"
          v-bind="slotProps"
        />
      </template>

    </v-data-table>

  </div>
</template>
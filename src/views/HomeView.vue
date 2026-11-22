<script setup>
import { onMounted, ref } from 'vue'
import { obtenerDashboard } from '../services/dashboard'

const dashboard = ref(null)
const cargando = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    dashboard.value = await obtenerDashboard()
  } catch (err) {
    error.value = err.message
  } finally {
    cargando.value = false
  }
})
</script>

<template>
  <main>
    <h1>Dashboard de Dominios Solunet</h1>

    <p v-if="cargando">Cargando datos…</p>
    <p v-else-if="error" role="alert">No se pudo cargar el dashboard: {{ error }}</p>

    <template v-else-if="dashboard">
      <section class="metricas">
        <article>
          <span>Total de dominios</span>
          <strong>{{ dashboard.totalDominios }}</strong>
        </article>

        <article>
          <span>Activos</span>
          <strong>{{ dashboard.dominiosActivos }}</strong>
        </article>

        <article>
          <span>Pendientes de renovación</span>
          <strong>{{ dashboard.pendientesRenovacion }}</strong>
        </article>

        <article>
          <span>Expiran en 30 días</span>
          <strong>{{ dashboard.expiranEn30Dias }}</strong>
        </article>
      </section>

      <section>
        <h2>Próximas expiraciones</h2>

        <p v-if="dashboard.proximasExpiraciones.length === 0">
          No hay próximas expiraciones.
        </p>

        <table v-else>
          <thead>
            <tr>
              <th>Dominio</th>
              <th>Cliente</th>
              <th>Fecha de expiración</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="dominio in dashboard.proximasExpiraciones" :key="dominio.id">
              <td>{{ dominio.nombreDominio }}</td>
              <td>{{ dominio.clienteNombre }}</td>
              <td>{{ dominio.fechaExpiracion }}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </template>
  </main>
</template>

<style scoped>
main {
  max-width: 1000px;
  margin: 2rem auto;
  padding: 0 1rem;
  font-family: Arial, sans-serif;
}

.metricas {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
  margin: 1.5rem 0 2rem;
}

article {
  padding: 1rem;
  border: 1px solid #ddd;
  border-radius: 8px;
}

article span,
article strong {
  display: block;
}

article strong {
  margin-top: 0.5rem;
  font-size: 1.8rem;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 0.75rem;
  border-bottom: 1px solid #ddd;
  text-align: left;
}
</style>
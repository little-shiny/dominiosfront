<template>
  <v-app>
    <!-- Menú lateral -->
    <v-navigation-drawer
      permanent
      width="250"
      color="primary"
    >
      <!-- Logo -->
      <div class="pa-6">
        <h2 class="text-white">SOLUNET</h2>
        <p class="text-white text-caption">
          Gestión de dominios
        </p>
      </div>

      <v-divider color="white" opacity="0.2"></v-divider>

      <!-- Menú -->
      <v-list
        nav
        bg-color="primary"
        class="px-3"
      >
        <v-list-item
          prepend-icon="mdi-view-dashboard"
          title="Resumen"
          to="/"
          rounded="lg"
        ></v-list-item>

        <v-list-item
          prepend-icon="mdi-domain"
          title="Dominios"
          to="/dominios"
          rounded="lg"
        ></v-list-item>

        <v-list-item
          prepend-icon="mdi-account-group"
          title="Clientes"
          to="/clientes"
          rounded="lg"
        ></v-list-item>

        <v-list-item
          prepend-icon="mdi-calendar-clock"
          title="Renovaciones"
          to="/renovaciones"
          rounded="lg"
        ></v-list-item>
      </v-list>

    </v-navigation-drawer>

    <!-- Zona principal -->
    <v-main>

      <!-- Cabecera -->
      <v-app-bar
        flat
        color="white"
        class="border-b"
      >
        <v-app-bar-title>
          Panel de administración
        </v-app-bar-title>

        <v-spacer></v-spacer>

        <v-btn
          icon="mdi-account-circle"
          variant="text"
        ></v-btn>
      </v-app-bar>

      <!-- Contenido -->
      <div class="pa-6">
        <router-view/>
      </div>

    </v-main>
  </v-app>
</template>

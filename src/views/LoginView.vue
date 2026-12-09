<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';

const router = useRouter();
const authStore = useAuthStore();

const username = ref('');
const password = ref('');
const mostrarPassword = ref(false);
const error = ref('');

async function iniciarSesion() {
    error.value = '';

    if (!username.value.trim() || !password.value) {
        error.value = 'Introduce el usuario y la contraseña.';
        return;
    }

    try {
        await authStore.login(
            username.value.trim(),
            password.value
        );

        await router.push('/dashboard');
    } catch (e) {
        if (e.response?.status === 401) {
            error.value = 'Usuario o contraseña incorrectos.';
        } else if (!e.response) {
            error.value = 'No se ha podido conectar con el servidor.';
        } else {
            error.value = 'Ha ocurrido un error al iniciar sesión.';
        }
    }
}
</script>

<template>
    <v-app class="login-app">
        <v-main class="login-page">
            <v-container fluid class="fill-height pa-4">
                <v-row align="center" justify="center" class="fill-height">
                    <v-col cols="12" sm="10" md="9" lg="8" xl="7">

                        <v-card class="login-card" elevation="8" rounded="xl">
                            <v-row no-gutters class="fill-height">

                                <!-- Panel de marca -->
                                <v-col cols="12" md="6" class="brand-panel">
                                    <div class="brand-content">

                                        <v-img src="/logosolunet.png" alt="Solunet" max-width="180" max-height="100"
                                            contain class="brand-logo" />



                                        <div class="brand-footer">
                                            <v-divider color="white" opacity="0.3" class="mb-4" />
                                            <p class="brand-description">
                                                Aplicación para la gestión de dominios
                                            </p>
                                        </div>

                                    </div>
                                </v-col>

                                <!-- Formulario -->
                                <v-col cols="12" md="6" class="form-panel">
                                    <div class="login-form">

                                        <div class="form-heading">
                                
                                            <h2>Iniciar sesión</h2>

                                            <p>
                                                Introduce tus credenciales para acceder.
                                            </p>
                                        </div>

                                        <v-form @submit.prevent="iniciarSesion">

                                            <!-- Usuario -->
                                            <v-text-field v-model="username" label="Usuario" placeholder="Tu usuario"
                                                prepend-inner-icon="mdi-account-outline" autocomplete="username"
                                                variant="outlined" color="primary" density="comfortable" rounded="lg"
                                                autofocus required class="mb-2" />

                                            <!-- Contraseña -->
                                            <v-text-field v-model="password" label="Contraseña"
                                                placeholder="Tu contraseña" prepend-inner-icon="mdi-lock-outline"
                                                :append-inner-icon="mostrarPassword
                                                    ? 'mdi-eye-off'
                                                    : 'mdi-eye'" :type="mostrarPassword
                                                        ? 'text'
                                                        : 'password'" @click:append-inner="
                                                        mostrarPassword = !mostrarPassword
                                                        " autocomplete="current-password" variant="outlined" color="primary"
                                                density="comfortable" rounded="lg" required class="mb-2" />

                                            <!-- Error -->
                                            <v-alert v-if="error" type="error" variant="tonal" density="comfortable"
                                                rounded="lg" class="mb-4">
                                                {{ error }}
                                            </v-alert>

                                            <!-- Botón -->
                                            <v-btn type="submit" color="primary" block size="large" rounded="lg"
                                                :loading="authStore.cargando" :disabled="authStore.cargando"
                                                class="login-button">
                                                {{
                                                    authStore.cargando
                                                        ? 'Accediendo...'
                                                        : 'Iniciar sesión'
                                                }}
                                            </v-btn>

                                        </v-form>
                                    </div>
                                </v-col>

                            </v-row>
                        </v-card>

                    </v-col>
                </v-row>
            </v-container>
        </v-main>
    </v-app>
</template>

<style scoped>
.login-app {
    min-height: 100vh;
    background: #f1f4f8;
}

.login-page {
    min-height: 100vh;
    background: #f1f4f8;
}

.login-card {
    min-height: 570px;
    overflow: hidden;
    background: white;
}

/* Panel de marca */
.brand-panel {
    display: flex;
    align-items: center;
    padding: 55px;
    color: white;
    background: linear-gradient(145deg, #142b45, #234d70);
}

.brand-content {
    width: 100%;
}

.brand-logo {
    margin-bottom: 45px;
}

.brand-title {
    margin-bottom: 20px;
    font-size: 32px;
    font-weight: 700;
    line-height: 1.2;
}

.brand-description {
    max-width: 330px;
    color: #d3deea;
    font-size: 15px;
    line-height: 1.8;
}

.brand-footer {
    margin-top: 100px;
    color: #c3d1df;
    font-size: 12px;
}

/* Formulario */
.form-panel {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 55px;
}

.login-form {
    width: 100%;
    max-width: 350px;
}

.form-heading {
    margin-bottom: 35px;
}

.form-subtitle {
    color: #477da9;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 2px;
}

.form-heading h2 {
    margin-top: 10px;
    margin-bottom: 10px;
    color: #142b45;
    font-size: 28px;
    font-weight: 700;
}

.form-heading p {
    color: #7a8795;
    font-size: 14px;
}

.login-button {
    min-height: 48px;
    margin-top: 8px;
    font-weight: 600;
    letter-spacing: 0.2px;
}

.login-help {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: 30px;
    color: #94a3b8;
    font-size: 12px;
    text-align: center;
}

/* Adaptación móvil */
@media (max-width: 960px) {
    .brand-panel {
        padding: 35px;
    }

    .brand-logo {
        margin-bottom: 25px;
    }

    .brand-footer {
        margin-top: 35px;
    }

    .form-panel {
        padding: 40px 30px;
    }
}

@media (max-width: 600px) {
    .login-card {
        min-height: auto;
    }

    .brand-panel {
        padding: 30px;
    }

    .brand-title {
        font-size: 25px;
    }

    .brand-description {
        font-size: 14px;
    }

    .brand-footer {
        margin-top: 25px;
    }

    .form-panel {
        padding: 35px 25px;
    }

    .form-heading {
        margin-bottom: 25px;
    }
}
</style>

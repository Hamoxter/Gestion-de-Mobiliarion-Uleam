<script setup>
import { ref } from 'vue'

const emit = defineEmits(['login'])

const correo = ref('')
const contrasena = ref('')

function enviarFormulario() {
  emit('login', {
    correo: correo.value.trim(),
    contrasena: contrasena.value
  })
}
</script>

<template>
  <section class="pantalla-inicio-sesion">
    <form class="tarjeta-inicio-sesion" @submit.prevent="enviarFormulario">
      <div>
        <h1>Iniciar sesión</h1>
        <p class="texto-secundario">Sistema de gestión de mobiliario</p>

        <label for="correo">Correo electrónico</label>
        <input
          id="correo"
          v-model="correo"
          type="text"
          placeholder="usuario@uleam.edu.ec"
          required
        />

        <label for="contrasena">Contraseña</label>
        <input
          id="contrasena"
          v-model="contrasena"
          type="password"
          placeholder="Ingrese su contraseña"
          required
        />

        <button class="boton principal ancho-completo" type="submit">
          Iniciar sesión
        </button>
        <p class="nota-login">
          Ingrese con una cuenta registrada por el administrador.
        </p>
      </div>

      <div class="uleam">
        <img
          src="https://www.uleam.edu.ec/wp-content/uploads/2012/09/LOGO-ULEAM.png"
          alt="Logotipo de la ULEAM"
        />
      </div>
    </form>
  </section>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  usuarios: { type: Array, required: true }
})

const emit = defineEmits(['crear', 'eliminar'])

const nombre = ref('')
const correo = ref('')
const contrasena = ref('')
const rol = ref('Consulta')
const cargo = ref('')

function registrarUsuario() {
  if (!nombre.value.trim() || !correo.value.trim() || !contrasena.value) {
    window.alert('Complete todos los campos.')
    return
  }

  emit('crear', {
    nombre: nombre.value,
    correo: correo.value,
    contrasena: contrasena.value,
    rol: rol.value,
    cargo: cargo.value.trim()
  })

  nombre.value = ''
  correo.value = ''
  contrasena.value = ''
  rol.value = 'Consulta'
  cargo.value.trim() == ''
}
</script>

<template>
  <section>
    <div class="encabezado-seccion">
      <div>
        <h3>Administración de usuarios</h3>
        <p class="texto-secundario">Registra cuentas y asigna permisos de acceso.</p>
      </div>
    </div>

    <div class="panel-formulario">
      <h3>Registrar nuevo usuario</h3>
      <form class="rejilla-formulario" @submit.prevent="registrarUsuario">
        <label>Nombre completo
          <input v-model="nombre" required placeholder="Nombre del usuario" />
        </label>
        <label>Correo electrónico
          <input v-model="correo" type="text" required placeholder="usuario@uleam.edu.ec" />
        </label>
        <label>Contraseña
          <input v-model="contrasena" type="password" required minlength="4" placeholder="Contraseña" />
        </label>
        <label>Rol
          <select v-model="rol">
            <option value="Consulta">Consulta</option>
            <option value="Administrador">Administrador</option>
          </select>
        </label>
        <label>Cargo
          <input v-model="cargo" placeholder="Cargo institucional"/>
        </label>
        <div class="acciones-formulario dos-columnas">
          <button class="boton principal" type="submit">Registrar usuario</button>
        </div>
      </form>
    </div>

    <div class="tabla-contenedor">
      <h3>Usuarios registrados</h3>
      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Correo</th>
            <th>Rol</th>
            <th>Cargo institucional</th>
            <th>Acción</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="usuario in props.usuarios" :key="usuario.id">
            <td>{{ usuario.nombre }}</td>
            <td>{{ usuario.correo }}</td>
            <td>{{ usuario.rol }}</td>
            <td>{{ usuario.cargo }}</td>
            <td>
              <button class="boton peligro" type="button" @click="emit('eliminar', usuario.id)">
                Eliminar
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>



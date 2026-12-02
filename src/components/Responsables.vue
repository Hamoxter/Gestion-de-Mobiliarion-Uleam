<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  responsables: { type: Array, required: true },
  muebles: { type: Array, required: true }
})

const emit = defineEmits(['registrar'])

const mostrarFormulario = ref(false)
const textoBusqueda = ref('')
const formulario = ref({ nombre: '', cargo: '', contacto: '', facultad: '' })

const responsablesFiltrados = computed(() => {
  const texto = textoBusqueda.value.toLowerCase().trim()

  return props.responsables.filter((persona) =>
    persona.nombre.toLowerCase().includes(texto) ||
    persona.cargo.toLowerCase().includes(texto) ||
    persona.facultad.toLowerCase().includes(texto)
  )
})

function contarMuebles(nombreResponsable) {
  return props.muebles.filter((mueble) => mueble.responsable === nombreResponsable).length
}

function registrarResponsable() {
  const datos = formulario.value
  const nombre = datos.nombre.trim()
  const cargo = datos.cargo.trim()
  const contacto = datos.contacto.trim()
  const facultad = datos.facultad.trim()

  // Validación 1: todos los campos son obligatorios.
  if (!nombre || !cargo || !contacto || !facultad) {
    window.alert('Complete todos los campos del responsable.')
    return
  }

  // Validación 2: no se permite registrar dos veces al mismo responsable.
  const yaExiste = props.responsables.some(
    (persona) => persona.nombre.toLowerCase() === nombre.toLowerCase()
  )

  if (yaExiste) {
    window.alert('Este responsable ya está registrado.')
    return
  }

  emit('registrar', { nombre, cargo, contacto, facultad })
  formulario.value = { nombre: '', cargo: '', contacto: '', facultad: '' }
  mostrarFormulario.value = false
  window.alert('Responsable registrado correctamente.')
}
</script>

<template>
  <section>
    <div class="encabezado-seccion">
      <div>
        <h3>Responsables</h3>
        <p class="texto-secundario">Personal encargado del mobiliario.</p>
      </div>
      <button class="boton principal" @click="mostrarFormulario = !mostrarFormulario">
        ＋ Agregar responsable
      </button>
    </div>

    <div class="filtros filtros-simples">
      <input v-model="textoBusqueda" type="search" placeholder="Buscar por nombre, cargo o facultad" />
    </div>

    <div v-if="mostrarFormulario" class="panel-formulario">
      <form class="rejilla-formulario" @submit.prevent="registrarResponsable">
        <label>Nombre completo<input v-model="formulario.nombre" required /></label>
        <label>Rol o cargo
          <input v-model="formulario.cargo" required placeholder="Técnico de mantenimiento" />
        </label>
        <label>Contacto
          <input v-model="formulario.contacto" required placeholder="Teléfono o correo" />
        </label>
        <label>Facultad<input v-model="formulario.facultad" required placeholder="Ej. FCVT" /></label>
        <div class="acciones-formulario dos-columnas">
          <button class="boton exito" type="submit">Agregar</button>
          <button class="boton peligro" type="button" @click="mostrarFormulario = false">Cancelar</button>
        </div>
      </form>
    </div>

    <div class="rejilla-responsables">
      <article v-for="persona in responsablesFiltrados" :key="persona.nombre" class="tarjeta-responsable">
        <div class="avatar-responsable">♙</div>
        <h4>{{ persona.nombre }}</h4>
        <p>Cargo: {{ persona.cargo }}</p>
        <p>Contacto: {{ persona.contacto }}</p>
        <p>Facultad: {{ persona.facultad }}</p>
        <p>Muebles a cargo: <strong>{{ contarMuebles(persona.nombre) }}</strong></p>
      </article>
      <p v-if="responsablesFiltrados.length === 0" class="sin-resultados">
        No se encontraron responsables.
      </p>
    </div>
  </section>
</template>

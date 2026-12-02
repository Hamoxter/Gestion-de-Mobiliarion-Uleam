<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  ubicaciones: { type: Array, required: true },
  muebles: { type: Array, required: true }
})

const emit = defineEmits(['registrar'])

const mostrarFormulario = ref(false)
const textoBusqueda = ref('')
const formulario = ref({ nombre: '', bloque: '' })

const ubicacionesFiltradas = computed(() => {
  const texto = textoBusqueda.value.toLowerCase().trim()

  return props.ubicaciones.filter((ubicacion) =>
    ubicacion.nombre.toLowerCase().includes(texto) ||
    ubicacion.bloque.toLowerCase().includes(texto)
  )
})

// Cuenta cuántos muebles están registrados en una ubicación.
function contarMuebles(nombreUbicacion) {
  return props.muebles.filter((mueble) => mueble.ubicacion === nombreUbicacion).length
}

function registrarUbicacion() {
  const nombre = formulario.value.nombre.trim()
  const bloque = formulario.value.bloque.trim()

  // Validación 1: no se aceptan campos vacíos.
  if (!nombre || !bloque) {
    window.alert('Complete el nombre y el bloque de la ubicación.')
    return
  }

  // Validación 2: el nombre de la ubicación debe ser único.
  const yaExiste = props.ubicaciones.some(
    (ubicacion) => ubicacion.nombre.toLowerCase() === nombre.toLowerCase()
  )

  if (yaExiste) {
    window.alert('Esta ubicación ya está registrada.')
    return
  }

  emit('registrar', { nombre, bloque })
  formulario.value = { nombre: '', bloque: '' }
  mostrarFormulario.value = false
  window.alert('Ubicación registrada correctamente.')
}
</script>

<template>
  <section>
    <div class="encabezado-seccion">
      <div>
        <h3>Ubicaciones</h3>
        <p class="texto-secundario">Espacios donde se encuentra el mobiliario.</p>
      </div>
      <button class="boton principal" @click="mostrarFormulario = !mostrarFormulario">
        ＋ Agregar ubicación
      </button>
    </div>

    <div class="filtros filtros-simples">
      <input v-model="textoBusqueda" type="search" placeholder="Buscar por nombre o bloque" />
    </div>

    <div v-if="mostrarFormulario" class="panel-formulario">
      <form class="formulario-en-linea" @submit.prevent="registrarUbicacion">
        <label>Nombre
          <input v-model="formulario.nombre" required placeholder="Ej. Aula 201" />
        </label>
        <label>Facultad o bloque
          <input v-model="formulario.bloque" required placeholder="Ej. FCVT - Bloque 10" />
        </label>
        <button class="boton exito" type="submit">Agregar</button>
        <button class="boton peligro" type="button" @click="mostrarFormulario = false">Cancelar</button>
      </form>
    </div>

    <div class="rejilla-ubicaciones">
      <article v-for="ubicacion in ubicacionesFiltradas" :key="ubicacion.nombre" class="tarjeta-ubicacion">
        <div class="icono-ubicacion">⌖</div>
        <h4>{{ ubicacion.nombre }}</h4>
        <p>{{ ubicacion.bloque }}</p>
        <p>Muebles registrados: <strong>{{ contarMuebles(ubicacion.nombre) }}</strong></p>
      </article>
      <p v-if="ubicacionesFiltradas.length === 0" class="sin-resultados">
        No se encontraron ubicaciones.
      </p>
    </div>
  </section>
</template>

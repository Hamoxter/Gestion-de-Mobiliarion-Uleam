<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  ubicaciones: { type: Array, required: true },
  muebles: { type: Array, required: true },
  soloConsulta: { type: Boolean, default: false }
})

const emit = defineEmits(['registrar', 'editar', 'eliminar'])

const mostrarFormulario = ref(false)
const textoBusqueda = ref('')
const ubicacionEdicion = ref(null)
const formulario = ref({ nombre: '', bloque: '' })

const ubicacionesFiltradas = computed(() => {
  const texto = textoBusqueda.value.toLowerCase().trim()

  return props.ubicaciones.filter((ubicacion) =>
    ubicacion.nombre.toLowerCase().includes(texto) ||
    ubicacion.bloque.toLowerCase().includes(texto)
  )
})

// Cuenta los muebles de una ubicación
function contarMuebles(nombreUbicacion) {
  return props.muebles.filter(
    (mueble) => mueble.ubicacion === nombreUbicacion
  ).length
}

// Preparar edición
function prepararEdicion(ubicacion) {
  ubicacionEdicion.value = ubicacion.nombre

  formulario.value = {
    nombre: ubicacion.nombre,
    bloque: ubicacion.bloque
  }

  mostrarFormulario.value = true
}

// Cancelar formulario
function cancelarFormulario() {
  formulario.value = { nombre: '', bloque: '' }
  ubicacionEdicion.value = null
  mostrarFormulario.value = false
}

// Registrar o editar ubicación
function registrarUbicacion() {
  if (props.soloConsulta) return

  const nombre = formulario.value.nombre.trim()
  const bloque = formulario.value.bloque.trim()

  if (!nombre || !bloque) {
    window.alert('Complete el nombre y el bloque de la ubicación.')
    return
  }

  // Validar que el nombre no se repita
  const yaExiste = props.ubicaciones.some(
    (ubicacion) =>
      ubicacion.nombre.toLowerCase() === nombre.toLowerCase() &&
      ubicacion.nombre !== ubicacionEdicion.value
  )

  if (yaExiste) {
    window.alert('Esta ubicación ya está registrada.')
    return
  }

  if (ubicacionEdicion.value !== null) {
    emit('editar', {
      nombreAnterior: ubicacionEdicion.value,
      ubicacion: { nombre, bloque }
    })

    window.alert('Ubicación actualizada correctamente.')
  } else {
    emit('registrar', { nombre, bloque })
    window.alert('Ubicación registrada correctamente.')
  }

  cancelarFormulario()
}

// Eliminar ubicación
function eliminarUbicacion(ubicacion) {
  if (props.soloConsulta) return

  const tieneMuebles = props.muebles.some(
    (mueble) => mueble.ubicacion === ubicacion.nombre
  )

  if (tieneMuebles) {
    window.alert('No puedes eliminar esta ubicación porque tiene muebles asociados.')
    return
  }

  if (window.confirm(`¿Deseas eliminar la ubicación ${ubicacion.nombre}?`)) {
    emit('eliminar', ubicacion.nombre)
    window.alert('Solicitud de eliminación enviada.')
  }
}
</script>

<template>
  <section>
    <div class="encabezado-seccion">
      <div>
        <h3>Ubicaciones</h3>
        <p class="texto-secundario">Espacios donde se encuentra el mobiliario.</p>
      </div>

      <button
        v-if="!props.soloConsulta"
        class="boton principal"
        @click="cancelarFormulario(); mostrarFormulario = true"
      >
        ＋ Agregar ubicación
      </button>
    </div>

    <div class="filtros filtros-simples">
      <input
        v-model="textoBusqueda"
        type="search"
        placeholder="Buscar por nombre o bloque"
      />
    </div>

    <div v-if="mostrarFormulario && !props.soloConsulta" class="panel-formulario">
      <h3>{{ ubicacionEdicion !== null ? 'Editar ubicación' : 'Registrar ubicación' }}</h3>

      <form class="formulario-en-linea" @submit.prevent="registrarUbicacion">
        <label>
          Nombre
          <input v-model="formulario.nombre" required placeholder="Ej. Aula 201" />
        </label>

        <label>
          Facultad o bloque
          <input v-model="formulario.bloque" required placeholder="Ej. FCVT - Bloque 10" />
        </label>

        <button class="boton exito" type="submit">
          {{ ubicacionEdicion !== null ? 'Guardar cambios' : 'Agregar' }}
        </button>

        <button class="boton peligro" type="button" @click="cancelarFormulario">
          Cancelar
        </button>
      </form>
    </div>

    <div class="rejilla-ubicaciones">
      <article
        v-for="ubicacion in ubicacionesFiltradas"
        :key="ubicacion.nombre"
        class="tarjeta-ubicacion"
      >
        <div class="icono-ubicacion">⌖</div>
        <h4>{{ ubicacion.nombre }}</h4>
        <p>{{ ubicacion.bloque }}</p>

        <p>
          Muebles registrados:
          <strong>{{ contarMuebles(ubicacion.nombre) }}</strong>
        </p>

        <div v-if="!props.soloConsulta" class="acciones-mueble">
          <button
            class="boton principal"
            type="button"
            @click="prepararEdicion(ubicacion)"
          >
            ✎ Editar
          </button>

          <button
            class="boton peligro"
            type="button"
            @click="eliminarUbicacion(ubicacion)"
          >
            ✕ Eliminar
          </button>
        </div>
      </article>

      <p v-if="ubicacionesFiltradas.length === 0" class="sin-resultados">
        No se encontraron ubicaciones.
      </p>
    </div>
  </section>
</template>

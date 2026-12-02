<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  responsables: { type: Array, required: true },
  muebles: { type: Array, required: true },
  soloConsulta: { type: Boolean, default: false }
})

const emit = defineEmits(['registrar', 'editar', 'eliminar'])

const mostrarFormulario = ref(false)
const textoBusqueda = ref('')
const responsableEdicion = ref(null)

const formulario = ref({
  nombre: '',
  cargo: '',
  contacto: '',
  facultad: ''
})

const responsablesFiltrados = computed(() => {
  const texto = textoBusqueda.value.toLowerCase().trim()

  return props.responsables.filter((persona) =>
    persona.nombre.toLowerCase().includes(texto) ||
    persona.cargo.toLowerCase().includes(texto) ||
    persona.facultad.toLowerCase().includes(texto)
  )
})

function contarMuebles(nombreResponsable) {
  return props.muebles.filter(
    (mueble) => mueble.responsable === nombreResponsable
  ).length
}

// Preparar los datos para editar
function prepararEdicion(persona) {
  responsableEdicion.value = persona.nombre

  formulario.value = {
    nombre: persona.nombre,
    cargo: persona.cargo,
    contacto: persona.contacto,
    facultad: persona.facultad
  }

  mostrarFormulario.value = true
}

// Limpiar y cerrar el formulario
function cancelarFormulario() {
  formulario.value = {
    nombre: '',
    cargo: '',
    contacto: '',
    facultad: ''
  }

  responsableEdicion.value = null
  mostrarFormulario.value = false
}

// Registrar o editar responsable
function registrarResponsable() {
  if (props.soloConsulta) return

  const datos = formulario.value
  const nombre = datos.nombre.trim()
  const cargo = datos.cargo.trim()
  const contacto = datos.contacto.trim()
  const facultad = datos.facultad.trim()

// Validaciones

// Validar campos vacíos
  if (!nombre || !cargo || !contacto || !facultad) {
    window.alert('Complete todos los campos del responsable.')
    return
  }

  // Validar nombres repetidos
  const yaExiste = props.responsables.some(
    (persona) =>
      persona.nombre.toLowerCase() === nombre.toLowerCase() &&
      persona.nombre !== responsableEdicion.value
  )

  if (yaExiste) {
    window.alert('Este responsable ya está registrado.')
    return
  }

  if (responsableEdicion.value !== null) {
    emit('editar', {
      nombreAnterior: responsableEdicion.value,
      responsable: { nombre, cargo, contacto, facultad }
    })

    window.alert('Responsable actualizado correctamente.')
  } else {
    emit('registrar', { nombre, cargo, contacto, facultad })
    window.alert('Responsable registrado correctamente.')
  }

  cancelarFormulario()
}

// Eliminar responsable
function eliminarResponsable(persona) {
  if (props.soloConsulta) return

// Validar si tiene muebles asignados

  const tieneMuebles = props.muebles.some(
    (mueble) => mueble.responsable === persona.nombre
  )

  if (tieneMuebles) {
    window.alert(
      'No puedes eliminar este responsable porque tiene muebles asignados'
    )
    return
  }

  if (window.confirm(`¿Deseas eliminar a ${persona.nombre}?`)) {
    emit('eliminar', persona.nombre)
    window.alert('Responsable eliminado correctamente.')
  }
}
</script>

<template>
  <section>
    <div class="encabezado-seccion">
      <div>
        <h3>Responsables</h3>
        <p class="texto-secundario">Personal encargado del mobiliario.</p>
      </div>

      <button
        v-if="!props.soloConsulta"
        class="boton principal"
        @click="cancelarFormulario(); mostrarFormulario = true"
      >
        ＋ Agregar responsable
      </button>
    </div>

    <div class="filtros filtros-simples">
      <input
        v-model="textoBusqueda"
        type="search"
        placeholder="Buscar por nombre, cargo o facultad"
      />
    </div>

    <div v-if="mostrarFormulario && !props.soloConsulta" class="panel-formulario">
      <h3>
        {{ responsableEdicion !== null ? 'Editar responsable' : 'Registrar responsable' }}
      </h3>

      <form class="rejilla-formulario" @submit.prevent="registrarResponsable">
        <label>
          Nombre completo
          <input v-model="formulario.nombre" required />
        </label>

        <label>
          Rol o cargo
          <input
            v-model="formulario.cargo"
            required
            placeholder="Técnico de mantenimiento"
          />
        </label>

        <label>
          Contacto
          <input
            v-model="formulario.contacto"
            required
            placeholder="Teléfono o correo"
          />
        </label>

        <label>
          Facultad
          <input
            v-model="formulario.facultad"
            required
            placeholder="Ej. FCVT"
          />
        </label>

        <div class="acciones-formulario dos-columnas">
          <button class="boton exito" type="submit">
            {{ responsableEdicion !== null ? 'Guardar cambios' : 'Agregar' }}
          </button>

          <button
            class="boton peligro"
            type="button"
            @click="cancelarFormulario"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>

    <div class="rejilla-responsables">
      <article
        v-for="persona in responsablesFiltrados"
        :key="persona.nombre"
        class="tarjeta-responsable"
      >
        <div class="avatar-responsable">♙</div>
        <h4>{{ persona.nombre }}</h4>
        <p>Cargo: {{ persona.cargo }}</p>
        <p>Contacto: {{ persona.contacto }}</p>
        <p>Facultad: {{ persona.facultad }}</p>
        <p>
          Muebles a cargo:
          <strong>{{ contarMuebles(persona.nombre) }}</strong>
        </p>

        <div v-if="!props.soloConsulta" class="acciones-mueble">
          <button
            class="boton principal"
            type="button"
            @click="prepararEdicion(persona)"
          >
            ✎ Editar
          </button>

          <button
            class="boton peligro"
            type="button"
            @click="eliminarResponsable(persona)"
          >
            ✕ Eliminar
          </button>
        </div>
      </article>

      <p v-if="responsablesFiltrados.length === 0" class="sin-resultados">
        No se encontraron responsables.
      </p>
    </div>
  </section>
</template>

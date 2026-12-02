<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  muebles: { type: Array, required: true },
  responsables: { type: Array, required: true },
  historialEstados: { type: Array, required: true }
})

const emit = defineEmits(['registrar'])

function fechaActual() {
  const fecha = new Date()
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${anio}-${mes}-${dia}`
}

function formularioInicial() {
  return {
    codigo: props.muebles[0]?.codigo || '', nuevo: 'Disponible', responsable: '',
    motivo: '', fecha: fechaActual(), observaciones: ''
  }
}

const mostrarFormulario = ref(false)
const formulario = ref(formularioInicial())
const filtro = ref({ texto: '', estado: '' })

const muebleSeleccionado = computed(() =>
  props.muebles.find((mueble) => mueble.codigo === formulario.value.codigo)
)

const estadoActual = computed(() => muebleSeleccionado.value?.estado || '')

// Contadores
const disponibles = computed(() => props.muebles.filter((mueble) => mueble.estado === 'Disponible').length)
const asignados = computed(() => props.muebles.filter((mueble) => mueble.estado === 'Asignado').length)
const mantenimiento = computed(() => props.muebles.filter((mueble) => mueble.estado === 'En mantenimiento').length)
const deBaja = computed(() => props.muebles.filter((mueble) => mueble.estado === 'De baja').length)

const estadosFiltrados = computed(() => {
  const texto = filtro.value.texto.toLowerCase().trim()

  return props.historialEstados.filter((dato) => {
    const coincideTexto = dato.codigo.toLowerCase().includes(texto) ||
      dato.nombre.toLowerCase().includes(texto)
    const coincideEstado = !filtro.value.estado || dato.nuevo === filtro.value.estado
    return coincideTexto && coincideEstado
  })
})

function formatearFecha(fecha) {
  if (!fecha) return 'Sin fecha'
  return new Date(`${fecha}T00:00:00`).toLocaleDateString('es-EC')
}

function abrirFormulario() {
  formulario.value = formularioInicial()
  mostrarFormulario.value = true
}

function registrarCambioEstado() {
  const datos = formulario.value
  const mueble = muebleSeleccionado.value

  // Validaciones
  if (!mueble || !datos.responsable || !datos.motivo || !datos.fecha) {
    window.alert('Complete los campos obligatorios del cambio de estado')
    return
  }

  if (mueble.estado === datos.nuevo) {
    window.alert('Seleccione un estado diferente al estado actual')
    return
  }

  // Se envia el registro
  emit('registrar', {
    codigo: mueble.codigo,
    nombre: mueble.nombre,
    anterior: mueble.estado,
    nuevo: datos.nuevo,
    motivo: datos.motivo,
    responsable: datos.responsable,
    fecha: datos.fecha,
    observaciones: datos.observaciones.trim()
  })

  formulario.value = formularioInicial()
  mostrarFormulario.value = false
  window.alert('Estado actualizado correctamente.')
}
</script>

<template>
  <section>
    <div class="encabezado-seccion">
      <div>
        <h3>Estados del mobiliario</h3>
        <p class="texto-secundario">Registra la razón y el responsable de cada cambio.</p>
      </div>
      <button class="boton principal" @click="abrirFormulario">＋ Cambiar estado</button>
    </div>

    <div class="rejilla-estadisticas">
      <article class="tarjeta-estadistica">
        <span class="icono-estadistica verde">✓</span><div><p>Disponibles</p><strong>{{ disponibles }}</strong></div>
      </article>
      <article class="tarjeta-estadistica">
        <span class="icono-estadistica azul">♙</span><div><p>Asignados</p><strong>{{ asignados }}</strong></div>
      </article>
      <article class="tarjeta-estadistica">
        <span class="icono-estadistica naranja">⚒</span><div><p>En mantenimiento</p><strong>{{ mantenimiento }}</strong></div>
      </article>
      <article class="tarjeta-estadistica">
        <span class="icono-estadistica">×</span><div><p>De baja</p><strong>{{ deBaja }}</strong></div>
      </article>
    </div>

    <div v-if="mostrarFormulario" class="panel-formulario">
      <h3>Registrar cambio de estado</h3>
      <form class="rejilla-formulario" @submit.prevent="registrarCambioEstado">
        <label>Mueble
          <select v-model="formulario.codigo" required>
            <option v-for="mueble in props.muebles" :key="mueble.codigo" :value="mueble.codigo">
              {{ mueble.codigo }} - {{ mueble.nombre }}
            </option>
          </select>
        </label>
        <label>Estado actual<input :value="estadoActual" readonly /></label>
        <label>Nuevo estado
          <select v-model="formulario.nuevo" required>
            <option>Disponible</option><option>Asignado</option><option>En mantenimiento</option><option>De baja</option>
          </select>
        </label>
        <label>Responsable
          <select v-model="formulario.responsable" required>
            <option disabled value="">Seleccione un responsable</option>
            <option v-for="persona in props.responsables" :key="persona.nombre" :value="persona.nombre">
              {{ persona.nombre }}
            </option>
          </select>
        </label>
        <label>Razón
          <select v-model="formulario.motivo" required>
            <option disabled value="">Seleccione una razón</option>
            <option>Deterioro o daño</option><option>Reparación completada</option>
            <option>Asignación a un área</option><option>Devolución a bodega</option>
            <option>Baja definitiva</option><option>Inspección técnica</option><option>Otro</option>
          </select>
        </label>
        <label>Fecha<input v-model="formulario.fecha" type="date" required /></label>
        <label class="dos-columnas">Observaciones
          <textarea v-model="formulario.observaciones" rows="2" placeholder="Daño encontrado o trabajo realizado"></textarea>
        </label>
        <div class="acciones-formulario dos-columnas">
          <button class="boton exito" type="submit">Actualizar estado</button>
          <button class="boton peligro" type="button" @click="mostrarFormulario = false">Cancelar</button>
        </div>
      </form>
    </div>

    <div class="filtros filtros-estados">
      <input v-model="filtro.texto" type="search" placeholder="Buscar por código o nombre del mueble" />
      <select v-model="filtro.estado">
        <option value="">Todos los estados nuevos</option>
        <option>Disponible</option><option>Asignado</option><option>En mantenimiento</option><option>De baja</option>
      </select>
    </div>

    <h3 class="subtitulo-seccion">Historial de cambios de estado</h3>
    <div class="contenedor-tabla">
      <table>
        <thead>
          <tr>
            <th>Código</th><th>Mueble</th><th>Estado anterior</th><th>Estado nuevo</th>
            <th>Razón</th><th>Responsable</th><th>Fecha</th><th>Observaciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(dato, indice) in estadosFiltrados" :key="indice">
            <td>{{ dato.codigo }}</td><td>{{ dato.nombre }}</td><td>{{ dato.anterior }}</td><td>{{ dato.nuevo }}</td>
            <td>{{ dato.motivo }}</td><td>{{ dato.responsable }}</td><td>{{ formatearFecha(dato.fecha) }}</td>
            <td>{{ dato.observaciones || 'Sin observaciones' }}</td>
          </tr>
          <tr v-if="estadosFiltrados.length === 0">
            <td colspan="8" class="sin-datos">No se encontraron cambios de estado.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

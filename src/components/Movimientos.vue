<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  muebles: { type: Array, required: true },
  ubicaciones: { type: Array, required: true },
  responsables: { type: Array, required: true },
  movimientos: { type: Array, required: true }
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
    codigo: props.muebles[0]?.codigo || '',
    destino: '', responsable: '', motivo: 'Traslado',
    fecha: fechaActual(), detalle: ''
  }
}

const mostrarFormulario = ref(false)
const filtro = ref({ texto: '', motivo: '' })
const formulario = ref(formularioInicial())

const muebleSeleccionado = computed(() =>
  props.muebles.find((mueble) => mueble.codigo === formulario.value.codigo)
)

const ubicacionInicial = computed(() => muebleSeleccionado.value?.ubicacion || '')

const movimientosFiltrados = computed(() => {
  const texto = filtro.value.texto.toLowerCase().trim()

  return props.movimientos.filter((movimiento) => {
    const coincideTexto = movimiento.codigo.toLowerCase().includes(texto) ||
      movimiento.nombre.toLowerCase().includes(texto) ||
      movimiento.origen.toLowerCase().includes(texto) ||
      movimiento.destino.toLowerCase().includes(texto) ||
      movimiento.responsable.toLowerCase().includes(texto)
    const coincideMotivo = !filtro.value.motivo || movimiento.motivo === filtro.value.motivo
    return coincideTexto && coincideMotivo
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

function registrarMovimiento() {
  const datos = formulario.value
  const mueble = muebleSeleccionado.value

  // Validación 1: deben elegirse un mueble, destino, responsable y fecha.
  if (!mueble || !datos.destino || !datos.responsable || !datos.fecha) {
    window.alert('Complete los campos obligatorios del movimiento.')
    return
  }

  // Validación 2: origen y destino deben ser diferentes.
  if (mueble.ubicacion === datos.destino) {
    window.alert('El mueble ya se encuentra en esa ubicación.')
    return
  }

  emit('registrar', {
    codigo: mueble.codigo,
    nombre: mueble.nombre,
    origen: mueble.ubicacion,
    destino: datos.destino,
    motivo: datos.motivo,
    responsable: datos.responsable,
    fecha: datos.fecha,
    detalle: datos.detalle.trim()
  })

  formulario.value = formularioInicial()
  mostrarFormulario.value = false
  window.alert('Movimiento registrado correctamente.')
}
</script>

<template>
  <section>
    <div class="encabezado-seccion">
      <div>
        <h3>Movimientos</h3>
        <p class="texto-secundario">Historial de traslados de mobiliario</p>
      </div>
      <button class="boton principal" @click="abrirFormulario">＋ Realizar movimiento</button>
    </div>

    <div class="filtros filtros-movimientos">
      <input v-model="filtro.texto" type="search" placeholder="Buscar código, mueble, ubicación o responsable" />
      <select v-model="filtro.motivo">
        <option value="">Todos los motivos</option>
        <option>Traslado</option><option>Reubicación</option><option>Asignación</option>
        <option>Retiro</option><option>Mantenimiento</option>
      </select>
    </div>

    <div v-if="mostrarFormulario" class="panel-formulario">
      <h3>Registrar movimiento</h3>
      <form class="rejilla-formulario" @submit.prevent="registrarMovimiento">
        <label>Mobiliario
          <select v-model="formulario.codigo" required>
            <option v-for="mueble in props.muebles" :key="mueble.codigo" :value="mueble.codigo">
              {{ mueble.codigo }} - {{ mueble.nombre }}
            </option>
          </select>
        </label>
        <label>Ubicación inicial<input :value="ubicacionInicial" readonly /></label>
        <label>Destino
          <select v-model="formulario.destino" required>
            <option disabled value="">Seleccione el destino</option>
            <option v-for="ubicacion in props.ubicaciones" :key="ubicacion.nombre" :value="ubicacion.nombre">
              {{ ubicacion.nombre }}
            </option>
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
        <label>Motivo
          <select v-model="formulario.motivo">
            <option>Traslado</option><option>Reubicación</option><option>Asignación</option>
            <option>Retiro</option><option>Mantenimiento</option>
          </select>
        </label>
        <label>Fecha<input v-model="formulario.fecha" type="date" required /></label>
        <label class="dos-columnas">Detalle
          <textarea v-model="formulario.detalle" rows="2" placeholder="Detalle opcional"></textarea>
        </label>
        <div class="acciones-formulario dos-columnas">
          <button class="boton exito" type="submit">Registrar movimiento</button>
          <button class="boton peligro" type="button" @click="mostrarFormulario = false">Cancelar</button>
        </div>
      </form>
    </div>

    <div class="contenedor-tabla">
      <table>
        <thead>
          <tr>
            <th>#</th><th>Código</th><th>Mobiliario</th><th>Ubicación inicial</th>
            <th>Ubicación actual</th><th>Motivo</th><th>Responsable</th><th>Fecha</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(movimiento, indice) in movimientosFiltrados" :key="indice">
            <td>{{ indice + 1 }}</td><td>{{ movimiento.codigo }}</td><td>{{ movimiento.nombre }}</td>
            <td>{{ movimiento.origen }}</td><td>{{ movimiento.destino }}</td><td>{{ movimiento.motivo }}</td>
            <td>{{ movimiento.responsable }}</td><td>{{ formatearFecha(movimiento.fecha) }}</td>
          </tr>
          <tr v-if="movimientosFiltrados.length === 0">
            <td colspan="8" class="sin-datos">No se encontraron movimientos.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

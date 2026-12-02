<script setup>
import { computed, ref } from 'vue'

// Recibe los datos de las listas
const props = defineProps({
  muebles: { type: Array, required: true },
  ubicaciones: { type: Array, required: true },
  responsables: { type: Array, required: true },
  soloConsulta: { type: Boolean, default: false }
})

// Envia los datos para registrar

const emit = defineEmits(['registrar'])

const mostrarFormulario = ref(false)
const muebleQR = ref(null)
const filtro = ref({ texto: '', tipo: '', estado: '', ubicacion: '' })
const formulario = ref(datosIniciales())

function datosIniciales() {
  return {
    codigo: '', nombre: '', tipo: 'Silla', estado: 'Disponible',
    ubicacion: '', responsable: '', descripcion: ''
  }
}

// Filtros
const mueblesFiltrados = computed(() => {
  const texto = filtro.value.texto.toLowerCase().trim()

  return props.muebles.filter((mueble) => {
    const coincideTexto = mueble.codigo.toLowerCase().includes(texto) ||
      mueble.nombre.toLowerCase().includes(texto)
    const coincideTipo = !filtro.value.tipo || mueble.tipo === filtro.value.tipo
    const coincideEstado = !filtro.value.estado || mueble.estado === filtro.value.estado
    const coincideUbicacion = !filtro.value.ubicacion || mueble.ubicacion === filtro.value.ubicacion

    return coincideTexto && coincideTipo && coincideEstado && coincideUbicacion
  })
})

// Informacion para la API de QR
function obtenerUrlQR(mueble) {
  const informacion = [
    'ULEAM - Gestión de mobiliario',
    `Código: ${mueble.codigo}`,
    `Nombre: ${mueble.nombre}`,
    `Tipo: ${mueble.tipo}`,
    `Estado: ${mueble.estado}`,
    `Ubicación: ${mueble.ubicacion}`,
    `Responsable: ${mueble.responsable || 'Sin responsable'}`,
    `Descripción: ${mueble.descripcion || 'Sin descripción'}`
  ].join('\n')

  return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(informacion)}`
}
// Quita los filtros
function limpiarFiltros() {
  filtro.value = { texto: '', tipo: '', estado: '', ubicacion: '' }
}

// Validaciones
function registrarMueble() {
  const datos = formulario.value
  const codigo = datos.codigo.trim().toUpperCase()
  const nombre = datos.nombre.trim()

  // Datos obligatorios
  if (!codigo || !nombre || !datos.ubicacion) {
    window.alert('Complete los campos obligatorios del mobiliario.')
    return
  }

  // El codigo no se debe repetir
  const codigoRepetido = props.muebles.some(
    (mueble) => mueble.codigo.toLowerCase() === codigo.toLowerCase()
  )

  if (codigoRepetido) {
    window.alert('Este código ya está registrado.')
    return
  }

  // Se registra el mueble
  emit('registrar', {
    codigo,
    nombre,
    tipo: datos.tipo,
    estado: datos.estado,
    ubicacion: datos.ubicacion,
    responsable: datos.responsable || 'Sin responsable',
    descripcion: datos.descripcion.trim()
  })

  // Limpiar el formulario luego de registrar

  formulario.value = datosIniciales()
  mostrarFormulario.value = false
  window.alert('Mobiliario registrado correctamente')
}
</script>

// HTML

<template>
  <section>
    <div class="encabezado-seccion">
      <div>
        <h3>Inventario de mobiliario</h3>
        <p class="texto-secundario">Consulta y registra los muebles</p>
      </div>
      <button v-if="!props.soloConsulta" class="boton principal" @click="mostrarFormulario = !mostrarFormulario">
        ＋ Registrar mobiliario
      </button>
    </div>

    <div class="filtros filtros-inventario">
      <input v-model="filtro.texto" type="search" placeholder="Buscar por código o nombre" />
      <select v-model="filtro.tipo">
        <option value="">Todas las categorías</option>
        <option>Silla</option><option>Escritorio</option><option>Mesa</option><option>Máquina</option>
        <option>Archivador</option><option>Computador</option><option>Estantería</option>
      </select>
      <select v-model="filtro.estado">
        <option value="">Todos los estados</option>
        <option>Disponible</option><option>Asignado</option><option>En mantenimiento</option><option>De baja</option>
      </select>
      <select v-model="filtro.ubicacion">
        <option value="">Todas las ubicaciones</option>
        <option v-for="ubicacion in props.ubicaciones" :key="ubicacion.nombre" :value="ubicacion.nombre">
          {{ ubicacion.nombre }}
        </option>
      </select>
      <button class="boton contorno" @click="limpiarFiltros">Limpiar filtros</button>
    </div>

    <div v-if="mostrarFormulario && !props.soloConsulta" class="panel-formulario">
      <h3>Registrar mobiliario</h3>
      <form class="rejilla-formulario" @submit.prevent="registrarMueble">
        <label>Código<input v-model="formulario.codigo" required placeholder="MOB-009" /></label>
        <label>Nombre<input v-model="formulario.nombre" required placeholder="Silla operativa" /></label>
        <label>Tipo
          <select v-model="formulario.tipo">
            <option>Silla</option><option>Escritorio</option><option>Mesa</option><option>Máquina</option>
            <option>Archivador</option><option>Computador</option><option>Estantería</option>
          </select>
        </label>
        <label>Estado
          <select v-model="formulario.estado">
            <option>Disponible</option><option>Asignado</option><option>En mantenimiento</option><option>De baja</option>
          </select>
        </label>
        <label>Ubicación
          <select v-model="formulario.ubicacion" required>
            <option disabled value="">Seleccione una ubicación</option>
            <option v-for="ubicacion in props.ubicaciones" :key="ubicacion.nombre" :value="ubicacion.nombre">
              {{ ubicacion.nombre }}
            </option>
          </select>
        </label>
        <label>Responsable
          <select v-model="formulario.responsable">
            <option value="">Sin responsable asignado</option>
            <option v-for="persona in props.responsables" :key="persona.nombre" :value="persona.nombre">
              {{ persona.nombre }}
            </option>
          </select>
        </label>
        <label class="dos-columnas">Descripción
          <textarea v-model="formulario.descripcion" rows="2" placeholder="Descripción breve (opcional)"></textarea>
        </label>
        <div class="acciones-formulario dos-columnas">
          <button class="boton exito" type="submit">Registrar</button>
          <button class="boton peligro" type="button" @click="mostrarFormulario = false">Cancelar</button>
        </div>
      </form>
    </div>

    <div class="rejilla-muebles">
      <article v-for="mueble in mueblesFiltrados" :key="mueble.codigo" class="tarjeta-mueble">
        <div class="imagen-mueble">▣</div>
        <div class="datos-mueble">
          <h4>{{ mueble.nombre }}</h4>
          <p>Código: {{ mueble.codigo }}</p>
          <p>Tipo: {{ mueble.tipo }}</p>
          <p>Ubicación: {{ mueble.ubicacion }}</p>
          <p>Responsable: {{ mueble.responsable }}</p>
          <p v-if="mueble.descripcion">{{ mueble.descripcion }}</p>
          <span class="etiqueta-estado" :class="mueble.estado.toLowerCase().replaceAll(' ', '-')">
            {{ mueble.estado }}
          </span>
          <div class="acciones-mueble">
            <button class="boton contorno" type="button" @click="muebleQR = mueble">
              ▦ Generar código QR
            </button>
          </div>
        </div>
      </article>
      <p v-if="mueblesFiltrados.length === 0" class="sin-resultados">
        No se encontraron muebles con esos filtros.
      </p>
    </div>

    // Ventana del QR
    <div v-if="muebleQR" class="fondo-modal" @click.self="muebleQR = null">
      <div class="modal-qr" role="dialog" aria-modal="true" aria-labelledby="titulo-qr">
        <button class="cerrar-modal" type="button" aria-label="Cerrar" @click="muebleQR = null">×</button>
        <h3 id="titulo-qr">Código QR del mobiliario</h3>
        <p class="texto-secundario">{{ muebleQR.nombre }} · {{ muebleQR.codigo }}</p>
        <img class="imagen-qr" :src="obtenerUrlQR(muebleQR)" alt="Código QR del mobiliario" />
        <p class="nota-qr">Este QR contiene el código, nombre, tipo, estado, ubicación y responsable del mueble. Al escanearlo se mostrará esa información.</p>
        <div class="acciones-qr">
          <a class="boton principal" :href="obtenerUrlQR(muebleQR)" target="_blank" rel="noopener">Abrir imagen QR</a>
          <button class="boton contorno" type="button" @click="muebleQR = null">Cerrar</button>
        </div>
        <p class="fuente-qr">API pública utilizada: api.qrserver.com</p>
      </div>
    </div>
  </section>
</template>

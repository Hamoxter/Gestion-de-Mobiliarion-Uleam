<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  muebles: { type: Array, required: true },
  ubicaciones: { type: Array, required: true },
  reportes: { type: Array, required: true },
  usuarioActual: { type: String, required: true },
  soloConsulta: { type: Boolean, default: false }
})

const emit = defineEmits(['registrar', 'importar'])

const mostrarFormulario = ref(false)
const resumenVisible = ref(false)
const filtro = ref({ texto: '', tipo: '' })
const formulario = ref({ tipo: 'Inventario general', ubicacion: 'Todas', estado: 'Todos' })
const resumen = ref({ total: 0, disponibles: 0, asignados: 0, mantenimiento: 0 })
const entradaArchivo = ref(null)

const tiposReporte = [
  'Inventario general',
  'Movimientos de mobiliario',
  'Mobiliario por ubicación',
  'Mobiliario en mantenimiento',
  'Mobiliario asignado',
  'Mobiliario en mal estado'
]

const reportesFiltrados = computed(() => {
  const texto = filtro.value.texto.toLowerCase().trim()

  return props.reportes.filter((reporte) => {
    const coincideTexto = reporte.codigo.toLowerCase().includes(texto) ||
      reporte.tipo.toLowerCase().includes(texto)
    const coincideTipo = !filtro.value.tipo || reporte.tipo === filtro.value.tipo
    return coincideTexto && coincideTipo
  })
})

function fechaActual() {
  const fecha = new Date()
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${anio}-${mes}-${dia}`
}

function formatearFecha(fecha) {
  if (!fecha) return 'Sin fecha'
  return new Date(`${fecha}T00:00:00`).toLocaleDateString('es-EC')
}

function generarReporte() {
  const datos = formulario.value

  // Se filtra el inventario según la ubicación y el estado del reporte.
  const mueblesDelReporte = props.muebles.filter((mueble) => {
    const coincideUbicacion = datos.ubicacion === 'Todas' || mueble.ubicacion === datos.ubicacion
    const coincideEstado = datos.estado === 'Todos' || mueble.estado === datos.estado
    return coincideUbicacion && coincideEstado
  })

  // Estos valores forman el resumen que se muestra en la pantalla.
  resumen.value = {
    total: mueblesDelReporte.length,
    disponibles: mueblesDelReporte.filter((mueble) => mueble.estado === 'Disponible').length,
    asignados: mueblesDelReporte.filter((mueble) => mueble.estado === 'Asignado').length,
    mantenimiento: mueblesDelReporte.filter((mueble) => mueble.estado === 'En mantenimiento').length
  }

  // Busca el número más alto para evitar repetir códigos tras importar reportes.
  const numeroMayor = props.reportes.reduce((mayor, reporte) => {
    const numero = Number(String(reporte.codigo).replace('RPT-', ''))
    return Number.isFinite(numero) ? Math.max(mayor, numero) : mayor
  }, 0)

  emit('registrar', {
    codigo: `RPT-${String(numeroMayor + 1).padStart(3, '0')}`,
    tipo: datos.tipo,
    ubicacion: datos.ubicacion,
    estado: datos.estado,
    fecha: fechaActual(),
    generadoPor: props.usuarioActual
  })

  resumenVisible.value = true
  mostrarFormulario.value = false
  window.alert('Reporte generado y agregado al historial.')
}

// Exporta el historial de reportes a un archivo JSON descargable.
function exportarJSON() {
  const contenido = {
    aplicacion: 'Gestión de mobiliario ULEAM',
    formato: 'reportes-json',
    version: 1,
    fechaExportacion: new Date().toISOString(),
    reportes: props.reportes
  }

  const archivo = new Blob(
    [JSON.stringify(contenido, null, 2)],
    { type: 'application/json' }
  )
  const direccion = URL.createObjectURL(archivo)
  const enlace = document.createElement('a')
  enlace.href = direccion
  enlace.download = `reportes-uleam-${fechaActual()}.json`
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
  window.setTimeout(() => URL.revokeObjectURL(direccion), 1000)
}

// Abre el selector de archivos del equipo.
function abrirImportador() {
  entradaArchivo.value?.click()
}

// Lee y valida el JSON antes de enviar los reportes a App.vue.
function importarJSON(evento) {
  const archivo = evento.target.files[0]
  if (!archivo) return

  const lector = new FileReader()

  lector.onload = () => {
    try {
      const contenido = JSON.parse(lector.result)
      // Se acepta un arreglo directo o un archivo exportado por este sistema.
      const lista = Array.isArray(contenido) ? contenido : contenido.reportes

      if (!Array.isArray(lista)) {
        window.alert('El archivo no contiene una lista de reportes válida.')
        return
      }

      const codigosExistentes = new Set(props.reportes.map((reporte) => reporte.codigo))
      const codigosDelArchivo = new Set()
      const reportesValidos = []

      lista.forEach((reporte) => {
        // Cada reporte debe tener código, tipo, ubicación, estado y fecha.
        const datosCorrectos = reporte &&
          typeof reporte.codigo === 'string' &&
          typeof reporte.tipo === 'string' &&
          typeof reporte.ubicacion === 'string' &&
          typeof reporte.estado === 'string' &&
          typeof reporte.fecha === 'string'

        if (!datosCorrectos) return

        // No se importan códigos que ya existan o que estén repetidos en el archivo.
        if (codigosExistentes.has(reporte.codigo) || codigosDelArchivo.has(reporte.codigo)) {
          return
        }

        codigosDelArchivo.add(reporte.codigo)
        reportesValidos.push({
          codigo: reporte.codigo,
          tipo: reporte.tipo,
          ubicacion: reporte.ubicacion,
          estado: reporte.estado,
          fecha: reporte.fecha,
          generadoPor: typeof reporte.generadoPor === 'string'
            ? reporte.generadoPor
            : 'Importado'
        })
      })

      if (reportesValidos.length > 0) {
        emit('importar', reportesValidos)
      }

      window.alert(
        `Importación finalizada. Se agregaron ${reportesValidos.length} reporte(s). ` +
        `${lista.length - reportesValidos.length} registro(s) fueron omitidos por estar incompletos o repetidos.`
      )
    } catch (error) {
      window.alert('No se pudo leer el archivo. Comprueba que tenga un formato JSON válido.')
    } finally {
      // Permite volver a seleccionar el mismo archivo si se necesita.
      evento.target.value = ''
    }
  }

  lector.onerror = () => {
    window.alert('Ocurrió un error al leer el archivo.')
    evento.target.value = ''
  }

  lector.readAsText(archivo)
}

</script>

<template>
  <section>
    <div class="encabezado-seccion">
      <div>
        <h3>Reportes</h3>
        <p class="texto-secundario">Consulta el resumen y el historial de reportes creados.</p>
      </div>
      <div class="acciones-reportes">
        <button v-if="!props.soloConsulta" class="boton principal" @click="mostrarFormulario = !mostrarFormulario">
          ＋ Generar reporte
        </button>
        <button class="boton contorno" @click="exportarJSON">
          ↓ Exportar JSON
        </button>
        <button v-if="!props.soloConsulta" class="boton contorno" @click="abrirImportador">
          ↑ Importar JSON
        </button>
        <input
          v-if="!props.soloConsulta"
          ref="entradaArchivo"
          class="oculto"
          type="file"
          accept=".json,application/json"
          @change="importarJSON"
        />
      </div>
    </div>

    <div v-if="mostrarFormulario && !props.soloConsulta" class="panel-formulario">
      <h3>Configurar reporte</h3>
      <form class="rejilla-formulario" @submit.prevent="generarReporte">
        <label>Tipo
          <select v-model="formulario.tipo">
            <option v-for="tipo in tiposReporte" :key="tipo">{{ tipo }}</option>
          </select>
        </label>
        <label>Ubicación
          <select v-model="formulario.ubicacion">
            <option>Todas</option>
            <option v-for="ubicacion in props.ubicaciones" :key="ubicacion.nombre">
              {{ ubicacion.nombre }}
            </option>
          </select>
        </label>
        <label>Estado
          <select v-model="formulario.estado">
            <option>Todos</option><option>Disponible</option><option>Asignado</option>
            <option>En mantenimiento</option><option>De baja</option>
          </select>
        </label>
        <div class="acciones-formulario dos-columnas">
          <button class="boton exito" type="submit">Generar</button>
          <button class="boton peligro" type="button" @click="mostrarFormulario = false">Cancelar</button>
        </div>
      </form>
    </div>

    <div v-if="resumenVisible" class="resumen-reportes">
      <h3>Resumen del último reporte</h3>
      <div class="elementos-resumen">
        <span>Total: <strong>{{ resumen.total }}</strong></span>
        <span>Disponibles: <strong>{{ resumen.disponibles }}</strong></span>
        <span>Asignados: <strong>{{ resumen.asignados }}</strong></span>
        <span>En mantenimiento: <strong>{{ resumen.mantenimiento }}</strong></span>
      </div>
    </div>

    <div class="filtros filtros-reportes">
      <input v-model="filtro.texto" type="search" placeholder="Buscar por código o tipo de reporte" />
      <select v-model="filtro.tipo">
        <option value="">Todos los tipos</option>
        <option v-for="tipo in tiposReporte" :key="tipo">{{ tipo }}</option>
      </select>
    </div>

    <h3 class="subtitulo-seccion">Historial de reportes</h3>
    <div class="contenedor-tabla">
      <table>
        <thead>
          <tr>
            <th>#</th><th>Código</th><th>Tipo de reporte</th><th>Ubicación</th>
            <th>Estado</th><th>Fecha</th><th>Generado por</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(reporte, indice) in reportesFiltrados" :key="reporte.codigo">
            <td>{{ indice + 1 }}</td><td>{{ reporte.codigo }}</td><td>{{ reporte.tipo }}</td>
            <td>{{ reporte.ubicacion }}</td><td>{{ reporte.estado }}</td>
            <td>{{ formatearFecha(reporte.fecha) }}</td><td>{{ reporte.generadoPor }}</td>
          </tr>
          <tr v-if="reportesFiltrados.length === 0">
            <td colspan="7" class="sin-datos">No se encontraron reportes.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

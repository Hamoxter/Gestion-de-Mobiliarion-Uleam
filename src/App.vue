<script setup>
import { computed, ref, watch } from 'vue'
import { obtenerDatos, guardarDatos, obtenerUsuarios, guardarUsuarios } from './services/ApiLocal.js'

// Componentes
import InicioSesion from './components/InicioSesion.vue'
import MenuLateral from './components/MenuLateral.vue'
import BarraSuperior from './components/BarraSuperior.vue'
import Inicio from './components/Inicio.vue'
import Inventario from './components/Inventario.vue'
import Ubicaciones from './components/Ubicaciones.vue'
import Responsables from './components/Responsables.vue'
import Movimientos from './components/Movimientos.vue'
import Estados from './components/Estados.vue'
import Reportes from './components/Reportes.vue'
import Usuarios from './components/Usuarios.vue'



// Cargar los datos guardados
const datosGuardados = obtenerDatos()

const muebles = ref(datosGuardados.muebles)
const ubicaciones = ref(datosGuardados.ubicaciones)
const responsables = ref(datosGuardados.responsables)
const movimientos = ref(datosGuardados.movimientos)
const historialEstados = ref(datosGuardados.historialEstados)
const reportes = ref(datosGuardados.reportes)

// Se guardan los cambios realizados
watch(
  [muebles, ubicaciones, responsables, movimientos, historialEstados, reportes],
  () => {
    const guardado = guardarDatos({
      muebles: muebles.value,
      ubicaciones: ubicaciones.value,
      responsables: responsables.value,
      movimientos: movimientos.value,
      historialEstados: historialEstados.value,
      reportes: reportes.value
    })

    if (!guardado) {
      console.warn('Revisa el espacio disponible del navegador para guardar los datos.')
    }
  },
  { deep: true, immediate: true }
)

// Inicio de sesión

const sesionIniciada = ref(false)
const usuarios = ref(obtenerUsuarios())
const usuarioActual = ref(null)
const pantallaActual = ref('inicio')
const fechaHoy = new Date().toLocaleDateString('es-EC')

const opcionesMenu = [
  { id: 'inicio', texto: '⌂ Inicio', titulo: 'Panel principal' },
  { id: 'inventario', texto: '▣ Inventario', titulo: 'Inventario' },
  { id: 'ubicaciones', texto: '⌖ Ubicaciones', titulo: 'Ubicaciones' },
  { id: 'responsables', texto: '♙ Responsables', titulo: 'Responsables' },
  { id: 'movimientos', texto: '⇄ Movimientos', titulo: 'Movimientos' },
  { id: 'estados', texto: '◉ Estados', titulo: 'Estados' },
  { id: 'reportes', texto: '▤ Reportes', titulo: 'Reportes' },
  { id: 'usuarios', texto: '♙ Usuarios', titulo: 'Administración de usuarios' }
]

// Usuario tipo consultas (Solo ve el inventario y los reportes)
const opcionesVisibles = computed(() => {
  if (usuarioActual.value?.rol === 'Administrador') return opcionesMenu
  return opcionesMenu.filter((opcion) => ['inicio', 'inventario', 'reportes'].includes(opcion.id))
})

const esAdministrador = computed(() => usuarioActual.value?.rol === 'Administrador')

const tituloPantalla = computed(() => {
  const opcion = opcionesMenu.find((item) => item.id === pantallaActual.value)
  return opcion ? opcion.titulo : 'Panel principal'
})

// Validacion del correo y contraseña
function iniciarSesion(datos) {
  const usuario = usuarios.value.find((item) =>
    item.correo.toLowerCase() === datos.correo.trim().toLowerCase() &&
    item.contrasena === datos.contrasena
  )

  if (!usuario) {
    window.alert('Correo o contraseña incorrectos.')
    return
  }

  usuarioActual.value = usuario
  sesionIniciada.value = true
  pantallaActual.value = 'inicio'
}

function cerrarSesion() {
  sesionIniciada.value = false
  usuarioActual.value = null
  pantallaActual.value = 'inicio'
}

// Evita que el usuario de consulta acceda a modulos de admin
function cambiarPantalla(nombre) {
  const permitidas = usuarioActual.value?.rol === 'Administrador'
    ? opcionesMenu.map((opcion) => opcion.id)
    : ['inicio', 'inventario', 'reportes']

  if (!permitidas.includes(nombre)) {
    window.alert('No tienes permisos para acceder a este módulo.')
    pantallaActual.value = 'inicio'
    return
  }

  pantallaActual.value = nombre
}

// Funcion de crear Usuario
function crearUsuario(datos) {
  if (!esAdministrador.value) return

  const correo = datos.correo.trim().toLowerCase()
  if (usuarios.value.some((item) => item.correo.toLowerCase() === correo)) {
    window.alert('Ya existe un usuario con ese correo')
    return
  }

  
usuarios.value.push({
    id: Date.now(),
    nombre: datos.nombre.trim(),
    correo,
    contrasena: datos.contrasena,
    rol: datos.rol,
    cargo: datos.cargo.trim()
})

  guardarUsuarios(usuarios.value)
  window.alert('Usuario registrado correctamente')
}

function eliminarUsuario(id) {
  if (!esAdministrador.value) return

  const usuario = usuarios.value.find((item) => item.id === id)
  if (!usuario) return

  if (usuario.id === usuarioActual.value.id) {
    window.alert('No puedes eliminar la cuenta con la que has iniciado sesión')
    return
  }

  const cantidadAdministradores = usuarios.value.filter((item) => item.rol === 'Administrador').length
  if (usuario.rol === 'Administrador' && cantidadAdministradores <= 1) {
    window.alert('Debe existir al menos un administrador.')
    return
  }

  if (window.confirm(`¿Deseas eliminar a ${usuario.nombre}?`)) {
    usuarios.value = usuarios.value.filter((item) => item.id !== id)
    guardarUsuarios(usuarios.value)
  }
}

// Contadores

const estadisticas = computed(() => ({
  total: muebles.value.length,
  disponibles: muebles.value.filter((mueble) => mueble.estado === 'Disponible').length,
  asignados: muebles.value.filter((mueble) => mueble.estado === 'Asignado').length,
  mantenimiento: muebles.value.filter((mueble) => mueble.estado === 'En mantenimiento').length,
  deBaja: muebles.value.filter((mueble) => mueble.estado === 'De baja').length
}))

// Guardar un mueble

function guardarMueble(nuevoMueble) {
  muebles.value.push(nuevoMueble)
}

// Editar un mueble
function editarMueble(datos) {
  if (!esAdministrador.value) return

  const indice = muebles.value.findIndex(
    (item) => item.codigo === datos.codigoAnterior
  )

  if (indice !== -1) {
    muebles.value.splice(indice, 1, datos.mueble)

    // Actualizar el código en los registros relacionados
    movimientos.value.forEach((movimiento) => {
      if (movimiento.codigo === datos.codigoAnterior) {
        movimiento.codigo = datos.mueble.codigo
      }
    })

    historialEstados.value.forEach((cambio) => {
      if (cambio.codigo === datos.codigoAnterior) {
        cambio.codigo = datos.mueble.codigo
      }
    })
  }
}

// Eliminar un mueble
function eliminarMueble(codigo) {
  if (!esAdministrador.value) return

  muebles.value = muebles.value.filter(
    (item) => item.codigo !== codigo
  )
}

// Registrar ubicación

function guardarUbicacion(nuevaUbicacion) {
  ubicaciones.value.push(nuevaUbicacion)
}

// Editar ubicación
function editarUbicacion(datos) {
  if (!esAdministrador.value) return

  const indice = ubicaciones.value.findIndex(
    (item) => item.nombre === datos.nombreAnterior
  )

  if (indice !== -1) {
    // Actualizar también los muebles que usan esa ubicación
    const nombreAnterior = datos.nombreAnterior

    muebles.value.forEach((mueble) => {
      if (mueble.ubicacion === nombreAnterior) {
        mueble.ubicacion = datos.ubicacion.nombre
      }
    })

    ubicaciones.value.splice(indice, 1, datos.ubicacion)
  }
}

// Eliminar ubicación
function eliminarUbicacion(nombre) {
  if (!esAdministrador.value) return

  ubicaciones.value = ubicaciones.value.filter(
    (item) => item.nombre !== nombre
  )
}

// Registrar responsable
function guardarResponsable(nuevoResponsable) {
  responsables.value.push(nuevoResponsable)
}
// Editar responsable
function editarResponsable(datos) {
  if (!esAdministrador.value) return

  const indice = responsables.value.findIndex(
    (item) => item.nombre === datos.nombreAnterior
  )

  if (indice !== -1) {
    const nombreAnterior = datos.nombreAnterior

    // Actualizar el nombre en los muebles relacionados
    muebles.value.forEach((mueble) => {
      if (mueble.responsable === nombreAnterior) {
        mueble.responsable = datos.responsable.nombre
      }
    })

    responsables.value.splice(indice, 1, datos.responsable)
  }
}

// Eliminar responsable
function eliminarResponsable(nombre) {
  if (!esAdministrador.value) return

  responsables.value = responsables.value.filter(
    (item) => item.nombre !== nombre
  )
}

// Registrar movimiento

function guardarMovimiento(nuevoMovimiento) {
  movimientos.value.push(nuevoMovimiento)

// Al registrar el movimiento, actualizamos la ubicación del mueble
  const mueble = muebles.value.find((item) => item.codigo === nuevoMovimiento.codigo)
  if (mueble) {
    mueble.ubicacion = nuevoMovimiento.destino
    mueble.responsable = nuevoMovimiento.responsable
  }
}

function guardarCambioEstado(cambio) {
  historialEstados.value.push(cambio)

  const mueble = muebles.value.find((item) => item.codigo === cambio.codigo)
  if (mueble) {
    mueble.estado = cambio.nuevo
  }
}

function guardarReporte(nuevoReporte) {
  reportes.value.push(nuevoReporte)
}

// Recibe reportes en json
function importarReportes(reportesImportados) {
  reportesImportados.forEach((reporte) => {
    reportes.value.push(reporte)
  })
}
</script>

<template>
  <InicioSesion v-if="!sesionIniciada" @login="iniciarSesion" />

  <div v-else class="sistema">
    <MenuLateral
      :opciones="opcionesVisibles"
      :pantalla-actual="pantallaActual"
      @cambiar="cambiarPantalla"
      @salir="cerrarSesion"
    />

    <main class="area-principal">
      <BarraSuperior :titulo="tituloPantalla" :usuario="usuarioActual.nombre" />

      <div class="contenido">
        <!-- Cada módulo se muestra en su propio componente. -->
        <Inicio
          v-if="pantallaActual === 'inicio'"
          :estadisticas="estadisticas"
          :movimientos="movimientos"
          :fecha-hoy="fechaHoy"
          @ver-movimientos="cambiarPantalla('movimientos')"
        />

        <Inventario
          v-else-if="pantallaActual === 'inventario'"
          :muebles="muebles"
          :solo-consulta="!esAdministrador"
          :ubicaciones="ubicaciones"
          :responsables="responsables"
          @registrar="guardarMueble"
          @editar="editarMueble"
          @eliminar="eliminarMueble"  
        />

        <Ubicaciones
          v-else-if="pantallaActual === 'ubicaciones'"
          :ubicaciones="ubicaciones"
          :muebles="muebles"
          @registrar="guardarUbicacion"
          @editar="editarUbicacion"
          @eliminar="eliminarUbicacion"
        />

        <Responsables
          v-else-if="pantallaActual === 'responsables'"
          :responsables="responsables"
          :muebles="muebles"
          @registrar="guardarResponsable"
          @editar="editarResponsable"
          @eliminar="eliminarResponsable"
        />

        <Movimientos
          v-else-if="pantallaActual === 'movimientos'"
          :muebles="muebles"
          :ubicaciones="ubicaciones"
          :responsables="responsables"
          :movimientos="movimientos"
          @registrar="guardarMovimiento"
        />

        <Estados
          v-else-if="pantallaActual === 'estados'"
          :muebles="muebles"
          :responsables="responsables"
          :historial-estados="historialEstados"
          @registrar="guardarCambioEstado"
        />

        <Reportes
          v-else-if="pantallaActual === 'reportes'"
          :muebles="muebles"
          :ubicaciones="ubicaciones"
          :reportes="reportes"
          :usuario-actual="usuarioActual.nombre"
          :solo-consulta="!esAdministrador"
          @registrar="guardarReporte"
          @importar="importarReportes"
        />

        <Usuarios
          v-else-if="pantallaActual === 'usuarios' && esAdministrador"
          :usuarios="usuarios"
          @crear="crearUsuario"
          @eliminar="eliminarUsuario"
        />
      </div>
    </main>
  </div>
</template>


const CLAVE_ALMACENAMIENTO = 'uleam123datos'

// Datos de demostracion
const datosIniciales = {
  muebles: [
    { codigo: 'MOB-001', nombre: 'Escritorio', tipo: 'Escritorio', estado: 'Asignado', ubicacion: 'Aula 101', responsable: 'Jefferson Moreira', descripcion: '' },
    { codigo: 'MOB-002', nombre: 'Silla operativa', tipo: 'Silla', estado: 'En mantenimiento', ubicacion: 'Laboratorio 1', responsable: 'Vanessa Molina', descripcion: '' },
    { codigo: 'MOB-003', nombre: 'Archivador', tipo: 'Archivador', estado: 'Disponible', ubicacion: 'Aula 102', responsable: 'Adolfo Meneses', descripcion: '' },
    { codigo: 'MOB-004', nombre: 'Mesa simple', tipo: 'Mesa', estado: 'Asignado', ubicacion: 'Aula 101', responsable: 'Ruber Naranjo', descripcion: '' },
    { codigo: 'MOB-005', nombre: 'Computador', tipo: 'Computador', estado: 'Disponible', ubicacion: 'Bodega', responsable: 'Andrés Pico', descripcion: '' },
    { codigo: 'MOB-006', nombre: 'Silla', tipo: 'Silla', estado: 'Disponible', ubicacion: 'Biblioteca', responsable: 'Vanessa Molina', descripcion: '' },
    { codigo: 'MOB-007', nombre: 'Estantería', tipo: 'Estantería', estado: 'Asignado', ubicacion: 'Biblioteca', responsable: 'Ruber Naranjo', descripcion: '' },
    { codigo: 'MOB-008', nombre: 'Máquina expendedora', tipo: 'Máquina', estado: 'En mantenimiento', ubicacion: 'Aula 101', responsable: 'Andrés Pico', descripcion: '' }
  ],
  ubicaciones: [
    { nombre: 'Aula 101', bloque: 'FCVT - Bloque 16' },
    { nombre: 'Aula 102', bloque: 'FCVT - Bloque 15' },
    { nombre: 'Laboratorio 1', bloque: 'FCVT - Bloque 15' },
    { nombre: 'Biblioteca', bloque: 'FCSD - Bloque 04' },
    { nombre: 'Bodega', bloque: 'Administración' },
    { nombre: 'Secretaría', bloque: 'FIIA - Bloque 08' }
  ],
  responsables: [
    { nombre: 'Jefferson Moreira', cargo: 'Encargado de bodega', contacto: 'No registrado', facultad: 'FCVT' },
    { nombre: 'Vanessa Molina', cargo: 'Técnica de mantenimiento', contacto: 'No registrado', facultad: 'FCVT' },
    { nombre: 'Adolfo Meneses', cargo: 'Responsable de aula', contacto: 'No registrado', facultad: 'FCVT' },
    { nombre: 'Ruber Naranjo', cargo: 'Responsable del aula', contacto: 'No registrado', facultad: 'FCVT' },
    { nombre: 'Andrés Pico', cargo: 'Administrador', contacto: 'No registrado', facultad: 'Administración' }
  ],
  movimientos: [
    { codigo: 'MOB-001', nombre: 'Escritorio', origen: 'Bodega', destino: 'Aula 101', motivo: 'Asignación', responsable: 'Jefferson Moreira', fecha: '2026-10-01', detalle: '' },
    { codigo: 'MOB-002', nombre: 'Silla operativa', origen: 'Aula 102', destino: 'Laboratorio 1', motivo: 'Mantenimiento', responsable: 'Vanessa Molina', fecha: '2026-10-02', detalle: '' },
    { codigo: 'MOB-003', nombre: 'Archivador', origen: 'Bodega', destino: 'Aula 102', motivo: 'Traslado', responsable: 'Adolfo Meneses', fecha: '2026-10-03', detalle: '' }
  ],
  historialEstados: [
    { codigo: 'MOB-002', nombre: 'Silla operativa', anterior: 'Disponible', nuevo: 'En mantenimiento', motivo: 'Deterioro o daño', responsable: 'Vanessa Molina', fecha: '2026-10-02', observaciones: 'Revisión técnica pendiente' },
    { codigo: 'MOB-008', nombre: 'Máquina expendedora', anterior: 'Disponible', nuevo: 'En mantenimiento', motivo: 'Inspección técnica', responsable: 'Andrés Pico', fecha: '2026-10-06', observaciones: '' }
  ],
  reportes: [
    { codigo: 'RPT-001', tipo: 'Inventario general', ubicacion: 'Todas', estado: 'Todos', fecha: '2026-10-01', generadoPor: 'Administrador' },
    { codigo: 'RPT-002', tipo: 'Movimientos de mobiliario', ubicacion: 'Todas', estado: 'Todos', fecha: '2026-10-02', generadoPor: 'Administrador' },
    { codigo: 'RPT-003', tipo: 'Mobiliario por ubicación', ubicacion: 'Aula 101', estado: 'Todos', fecha: '2026-10-03', generadoPor: 'Administrador' }
  ]
}

// Copia los datos iniciales
function copiarDatosIniciales() {
  return JSON.parse(JSON.stringify(datosIniciales))
}

// Lee los datos guardados
export function obtenerDatos() {
  try {
    const datosGuardados = localStorage.getItem(CLAVE_ALMACENAMIENTO)

    if (!datosGuardados) {
      return copiarDatosIniciales()
    }

    const datos = JSON.parse(datosGuardados)
    const datosPorDefecto = copiarDatosIniciales()

    Object.keys(datosPorDefecto).forEach((seccion) => {
      if (Array.isArray(datos[seccion])) {
        datosPorDefecto[seccion] = datos[seccion]
      }
    })

    return datosPorDefecto
  } catch (error) {
    console.error('No se pudieron leer los datos guardados:', error)
    return copiarDatosIniciales()
  }
}

export function guardarDatos(datos) {
  try {
    localStorage.setItem(CLAVE_ALMACENAMIENTO, JSON.stringify(datos))
    return true
  } catch (error) {
    console.error('No se pudieron guardar los datos:', error)
    return false
  }
}

export function eliminarDatosGuardados() {
  localStorage.removeItem(CLAVE_ALMACENAMIENTO)
}



// Usuarios del sistema
const CLAVE_USUARIOS = 'uleam123_usuarios'

// Obtiene los usuarios guardados
export function obtenerUsuarios() {
  try {
    const guardados = localStorage.getItem(CLAVE_USUARIOS)

    if (guardados) {
      const usuarios = JSON.parse(guardados)

      if (Array.isArray(usuarios)) {
        return usuarios
      }
    }
  } catch (error) {
    console.error('No se pudieron leer los usuarios:', error)
  }

  // Usuarios iniciales
  const iniciales = [
    {
      id: 1,
      nombre: 'Administrador',
      correo: 'admin@uleam.edu.ec',
      contrasena: 'admin123',
      rol: 'Administrador',
      cargo: 'Administrador del sistema'
    },
    {
      id: 2,
      nombre: 'Ruber Naranjo',
      correo: 'rubernaranjo@uleam.edu.ec',
      contrasena: 'ruber123',
      rol: 'Consulta',
      cargo: 'Personal administrativo'
    },
    {
      id: 3,
      nombre: 'Elian Erazo',
      correo: 'elianerazo@uleam.edu.ec',
      contrasena: 'elian123',
      rol: 'Consulta',
      cargo: 'Personal administrativo'
    }
  ]

  guardarUsuarios(iniciales)
  return iniciales
}

// Guarda los usuarios
export function guardarUsuarios(usuarios) {
  try {
    localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(usuarios))
    return true
  } catch (error) {
    console.error('No se pudieron guardar los usuarios:', error)
    return false
  }
}

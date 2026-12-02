<script setup>
import { computed } from 'vue'

const props = defineProps({
  estadisticas: { type: Object, required: true },
  movimientos: { type: Array, required: true },
  fechaHoy: { type: String, required: true }
})

const emit = defineEmits(['ver-movimientos'])

// Convierte la fecha guardada en dia/mes/año
function formatearFecha(fecha) {
  if (!fecha) return 'Sin fecha'
  return new Date(`${fecha}T00:00:00`).toLocaleDateString('es-EC')
}

// En el panel se muestran los cuatro movimientos más recientes.
const movimientosRecientes = computed(() =>
  [...props.movimientos].slice(-4).reverse()
)
</script>

<template>
  <section>
    <div class="encabezado-seccion">
      <div>
        <h3>Resumen general</h3>
        <p class="texto-secundario">Vista rápida del mobiliario</p>
      </div>
      <span class="texto-secundario">{{ props.fechaHoy }}</span>
    </div>

    <div class="rejilla-estadisticas">
      <article class="tarjeta-estadistica">
        <span class="icono-estadistica">▣</span>
        <div><p>Total de mobiliario</p><strong>{{ props.estadisticas.total }}</strong></div>
      </article>
      <article class="tarjeta-estadistica">
        <span class="icono-estadistica verde">✓</span>
        <div><p>Disponibles</p><strong>{{ props.estadisticas.disponibles }}</strong></div>
      </article>
      <article class="tarjeta-estadistica">
        <span class="icono-estadistica azul">♙</span>
        <div><p>Asignados</p><strong>{{ props.estadisticas.asignados }}</strong></div>
      </article>
      <article class="tarjeta-estadistica">
        <span class="icono-estadistica naranja">⚒</span>
        <div><p>En mantenimiento</p><strong>{{ props.estadisticas.mantenimiento }}</strong></div>
      </article>
    </div>

    <div class="encabezado-seccion">
      <div>
        <h3>Últimos movimientos</h3>
        <p class="texto-secundario">Historial de traslados y cambios</p>
      </div>
      <button class="boton contorno" @click="emit('ver-movimientos')">Ver todos</button>
    </div>

    <div class="contenedor-tabla">
      <table>
        <thead>
          <tr>
            <th>Código</th><th>Mobiliario</th><th>Ubicación actual</th><th>Motivo</th><th>Fecha</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="movimiento in movimientosRecientes"
            :key="movimiento.codigo + movimiento.fecha + movimiento.destino"
          >
            <td>{{ movimiento.codigo }}</td>
            <td>{{ movimiento.nombre }}</td>
            <td>{{ movimiento.destino }}</td>
            <td>{{ movimiento.motivo }}</td>
            <td>{{ formatearFecha(movimiento.fecha) }}</td>
          </tr>
          <tr v-if="movimientosRecientes.length === 0">
            <td colspan="5" class="sin-datos">No hay movimientos registrados.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup>
// El menú recibe las opciones y la pantalla seleccionada desde App.vue.
const props = defineProps({
  opciones: { type: Array, required: true },
  pantallaActual: { type: String, required: true }
})

const emit = defineEmits(['cambiar', 'salir'])
</script>

<template>
  <aside class="menu-lateral">
    <div class="marca">
      <span class="icono-marca">U</span>
      <span>ULEAM<br /><small>Mobiliario</small></span>
    </div>

    <nav>
      <button
        v-for="opcion in props.opciones"
        :key="opcion.id"
        class="enlace-menu"
        :class="{ activo: props.pantallaActual === opcion.id }"
        @click="emit('cambiar', opcion.id)"
      >
        {{ opcion.texto }}
      </button>

      <button class="enlace-menu" @click="emit('salir')">⇥ Salir</button>
    </nav>
  </aside>
</template>

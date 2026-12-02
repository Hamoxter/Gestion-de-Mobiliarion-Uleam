<script setup>
const props = defineProps({
  titulo: { type: String, required: true },
  usuario: { type: String, required: true }
})
</script>

<template>
  <header class="barra-superior">
    <h2>{{ props.titulo }}</h2>
    <span class="etiqueta-usuario">● {{ props.usuario }}</span>
  </header>
</template>

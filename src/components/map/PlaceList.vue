<script setup>
const props = defineProps({
  places: { type: Array, default: () => [] },
})
</script>

<template>
  <div class="place-list">
    <article v-for="place in props.places" :key="place.id" class="place-card">
      <h3>{{ place.name }}</h3>
      <p>{{ place.address }}</p>
      <p>{{ place.category }}</p>
    </article>
  </div>
</template>
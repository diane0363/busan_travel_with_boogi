<script setup>
const props = defineProps({
  places: { type: Array, default: () => [] },
  center: {
    type: Object,
    default: () => ({ lat: 35.1796, lng: 129.0756 }),
  },
})
const emit = defineEmits(['marker-click'])
</script>

<template>
  <div class="place-map">
    <p>지도 플레이스홀더</p>
    <ul>
      <li v-for="place in props.places" :key="place.id">
        <button @click="$emit('marker-click', place.id)">
          {{ place.name }}
        </button>
      </li>
    </ul>
  </div>
</template>
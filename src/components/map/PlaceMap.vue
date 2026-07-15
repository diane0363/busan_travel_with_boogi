<script setup>
const props = defineProps({
  places: { type: Array, default: () => [] },
  selectedPlaceId: { type: [String, Number, null], default: null },
  center: {
    type: Object,
    default: () => ({ lat: 35.1796, lng: 129.0756 }),
  },
})

const emit = defineEmits(['marker-click', 'select'])
</script>

<template>
  <div class="place-map">
    <ul class="map-place-list">
      <li v-for="place in props.places" :key="place.id">
        <button
          :class="{ active: props.selectedPlaceId === place.id }"
          @click="emit('marker-click', place.id); emit('select', place.id)"
        >
          {{ place.name }}
        </button>
      </li>
    </ul>
  </div>
</template>
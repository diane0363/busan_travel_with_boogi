<script setup>
const props = defineProps({
  places: { type: Array, default: () => [] },
  selectedPlaceId: { type: [String, Number, null], default: null },
  center: {
    type: Object,
    default: () => ({ lat: 35.1796, lng: 129.0756 }),
  },
  categories: {
    type: Array,
    default: () => [],
  },
  selectedCategory: {
    type: String,
    default: 'all',
  },
})

const emit = defineEmits(['marker-click', 'select', 'change-category'])
</script>

<template>
  <div class="place-map">
    <div class="category-buttons">
      <button
        v-for="category in props.categories"
        :key="category.key"
        class="category-btn"
        :class="{ active: props.selectedCategory === category.key }"
        @click="emit('change-category', category.key)"
      >
        {{ category.label }}
      </button>
    </div>

    <ul class="map-place-list">
      <li v-for="place in props.places" :key="place.id">
        <button
          class="place-item-btn"
          :class="{ active: props.selectedPlaceId === place.id }"
          @click="emit('marker-click', place.id); emit('select', place.id)"
        >
          {{ place.name }}
        </button>
      </li>
    </ul>
  </div>
</template>
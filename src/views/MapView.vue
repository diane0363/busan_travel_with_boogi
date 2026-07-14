<script setup>
import { ref, computed } from 'vue'
import PlaceMap from '@/components/map/PlaceMap.vue'
import PlaceList from '@/components/map/PlaceList.vue'

const categories = ['attraction', 'restaurant', 'cafe']
const selectedCategory = ref('attraction')
const searchText = ref('')
const places = ref([]) // TODO: busanData에서 loadPlaces 호출

const filteredPlaces = computed(() => {
  return places.value.filter((place) => {
    const text = searchText.value.toLowerCase()
    return (
      place.category === selectedCategory.value &&
      (place.name.toLowerCase().includes(text) ||
       place.address.toLowerCase().includes(text) ||
       place.tags.some((tag) => tag.toLowerCase().includes(text)))
    )
  })
})

function handleMarkerClick(placeId) {
  console.log('marker clicked', placeId)
}
</script>

<template>
  <div class="main-page">
    <header class="page-header">
      <h1>부산 여행 대시보드</h1>
    </header>

    <section class="main-controls">
      <div class="category-tabs">
        <button
          v-for="category in categories"
          :key="category"
          :class="{ active: selectedCategory === category }"
          @click="selectedCategory = category"
        >
          {{ category }}
        </button>
      </div>

      <input
        v-model="searchText"
        type="search"
        placeholder="검색어를 입력하세요"
      />
    </section>

    <section class="main-layout">
      <PlaceMap
        :places="filteredPlaces"
        :center="{ lat: 35.1796, lng: 129.0756 }"
        @marker-click="handleMarkerClick"
      />
      <PlaceList :places="filteredPlaces" />
    </section>
  </div>
</template>
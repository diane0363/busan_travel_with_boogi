<script setup>
import { ref, computed, onMounted } from 'vue'
import PlaceMap from '@/components/map/PlaceMap.vue'
import PlaceList from '@/components/map/PlaceList.vue'

const categories = ['attraction', 'restaurant', 'cafe']
const selectedCategory = ref('attraction')
const searchText = ref('')
const places = ref([])
const selectedPlaceId = ref(null)

const filteredPlaces = computed(() => {
  const text = searchText.value.toLowerCase()

  return places.value.filter((place) => {
    const matchesCategory = place.category === selectedCategory.value
    const matchesText =
      place.name.toLowerCase().includes(text) ||
      place.address.toLowerCase().includes(text) ||
      place.tags.some((tag) => tag.toLowerCase().includes(text))

    return matchesCategory && matchesText
  })
})

function mapItem(item, index, category) {
  return {
    id: item.contentid || `${category}-${index + 1}`,
    name: item.title || '이름 없음',
    address: item.addr1 || '주소 없음',
    category,
    imageUrl: item.firstimage || '',
    tags: [item.cat1, item.cat2, item.cat3].filter(Boolean),
  }
}

async function loadPlaces() {
  try {
    const [attractionRes, restaurantRes, cafeRes] = await Promise.all([
      fetch('/data/부산_관광지.json'),
      fetch('/data/부산_레포츠.json'),
      fetch('/data/부산_문화시설.json'),
    ])

    const attractionData = await attractionRes.json()
    const restaurantData = await restaurantRes.json()
    const cafeData = await cafeRes.json()

    const attractionItems = (attractionData.items || [])
      .slice(0, 12)
      .map((item, index) => mapItem(item, index, 'attraction'))

    const restaurantItems = (restaurantData.items || [])
      .slice(0, 12)
      .map((item, index) => mapItem(item, index, 'restaurant'))

    const cafeItems = (cafeData.items || [])
      .slice(0, 12)
      .map((item, index) => mapItem(item, index, 'cafe'))

    places.value = [...attractionItems, ...restaurantItems, ...cafeItems]
  } catch (error) {
    console.error('데이터 로드 실패:', error)
    places.value = []
  }
}

function handleMarkerClick(placeId) {
  selectedPlaceId.value = placeId
}

function handleSelectPlace(placeId) {
  selectedPlaceId.value = placeId
}

onMounted(() => {
  loadPlaces()
})
</script>

<template>
  <div class="main-page">
    <header class="page-header hero-header">
      <div class="hero-overlay">
        <h1>부산 여행 대시보드</h1>
      </div>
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
        :selected-place-id="selectedPlaceId"
        :center="{ lat: 35.1796, lng: 129.0756 }"
        @marker-click="handleMarkerClick"
        @select="handleSelectPlace"
      />

      <PlaceList
        :places="filteredPlaces"
        :selected-place-id="selectedPlaceId"
        @select="handleSelectPlace"
      />
    </section>
  </div>
</template>
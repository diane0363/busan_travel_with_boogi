<script setup>
import { ref, computed, onMounted } from 'vue'
import PlaceMap from '@/components/map/PlaceMap.vue'
import PlaceList from '@/components/map/PlaceList.vue'

const searchText = ref('')
const places = ref([])
const selectedPlaceId = ref(null)

const filteredPlaces = computed(() => {
  const text = searchText.value.toLowerCase()

  return places.value.filter((place) => {
    const matchesText =
      place.name.toLowerCase().includes(text) ||
      place.address.toLowerCase().includes(text) ||
      (place.tags || []).some((tag) => tag.toLowerCase().includes(text))

    return matchesText
  })
})

function mapItem(item, index, category, typeLabel) {
  return {
    id: item.contentid || `${category}-${index + 1}`,
    name: item.title || '이름 없음',
    address: item.addr1 || '주소 없음',
    category,
    typeLabel,
    imageUrl: item.firstimage || '',
    tags: [item.cat1, item.cat2, item.cat3].filter(Boolean),
  }
}

function normalizePlace(items, category, typeLabel) {
  return (items || []).slice(0, 10).map((item, index) => mapItem(item, index, category, typeLabel))
}

async function loadPlaces() {
  try {
    const [attractionRes, courseRes, cultureRes] = await Promise.all([
      fetch('/data/부산_관광지.json'),
      fetch('/data/부산_여행코스.json'),
      fetch('/data/부산_문화시설.json'),
    ])

    const attractionData = await attractionRes.json()
    const courseData = await courseRes.json()
    const cultureData = await cultureRes.json()

    const attractionItems = normalizePlace(attractionData.items, 'attraction', '부산 명소')
    const courseItems = normalizePlace(courseData.items, 'restaurant', '맛집 코스')
    const cultureItems = normalizePlace(cultureData.items, 'restaurant', '맛집 추천')

    places.value = [...attractionItems, ...courseItems, ...cultureItems]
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
        <div class="hero-content">
          <div class="hero-title-row">
            <h1>부산 여행 대시보드</h1>
            <img src="/부기.png" alt="부기" class="hero-bugi" />
          </div>
          <p class="hero-subtitle">부산 명소와 맛집을 한눈에 확인하세요</p>
        </div>

        <div class="weather-card">
          <div class="weather-icon">☀️</div>
          <div>
            <div class="weather-temp">24°C</div>
            <div class="weather-desc">맑음 · 해운대</div>
          </div>
        </div>
      </div>
    </header>

    <section class="main-controls">
      <input
        v-model="searchText"
        type="search"
        placeholder="명소나 맛집 검색"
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
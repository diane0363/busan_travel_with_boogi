<script setup>
import { nextTick, ref, watch } from 'vue'

const props = defineProps({
  places: { type: Array, default: () => [] },
  selectedPlaceId: { type: [String, Number, null], default: null },
})

const emit = defineEmits(['select'])

const listRef = ref(null)

function scrollToSelected() {
  if (!props.selectedPlaceId || !listRef.value) return

  const target = listRef.value.querySelector(`[data-place-id="${props.selectedPlaceId}"]`)
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
}

watch(
  () => props.selectedPlaceId,
  () => {
    nextTick(scrollToSelected)
  }
)
</script>

<template>
  <div ref="listRef" class="place-list">
    <article
      v-for="place in props.places"
      :key="place.id"
      :data-place-id="place.id"
      class="place-card"
      :class="{ active: props.selectedPlaceId === place.id }"
      @click="emit('select', place.id)"
    >
      <img
        v-if="place.imageUrl"
        :src="place.imageUrl"
        alt=""
        class="place-image"
      />

      <div class="place-text">
        <div v-if="place.typeLabel && place.typeLabel !== '맛집 코스'" class="place-type">
          {{ place.typeLabel }}
        </div>
        <h3>{{ place.name }}</h3>
        <p v-if="place.address && place.address !== '주소 없음'">{{ place.address }}</p>
        <div class="place-tags">
          <span v-for="tag in place.tags" :key="tag">{{ tag }}</span>
        </div>
      </div>
    </article>
  </div>
</template>
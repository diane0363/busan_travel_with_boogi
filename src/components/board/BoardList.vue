<script setup>
const props = defineProps({
  posts: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
})
const emit = defineEmits(['select', 'delete'])
</script>

<template>
  <div class="board-list">
    <p v-if="loading" class="status-text">로딩 중...</p>

    <div v-else class="board-list-items">
      <article
        v-for="post in posts"
        :key="post.id"
        class="board-item"
      >
        <button
          type="button"
          class="board-item-main"
          @click="$emit('select', post.id)"
        >
          <h2>{{ post.title }}</h2>
          <p class="board-meta">
            {{ post.author }} · {{ new Date(post.createdAt).toLocaleDateString() }}
            · 조회 {{ post.viewCount }}
          </p>
          <p class="board-excerpt">{{ post.content }}</p>
        </button>
        <button
          type="button"
          class="delete-btn"
          @click="$emit('delete', post.id)"
        >
          삭제
        </button>
      </article>
    </div>
  </div>
</template>
<script setup>
const props = defineProps({
  post: { type: Object, default: null },
})
const emit = defineEmits(['edit', 'delete'])
</script>

<template>
  <div class="board-detail" v-if="post">
    <h1>{{ post.title }}</h1>
    <p class="board-meta">
      {{ post.author }} · {{ new Date(post.createdAt).toLocaleString() }}
      · 조회 {{ post.viewCount }}
    </p>
    <div class="board-content">{{ post.content }}</div>
    <div class="detail-actions">
      <button type="button" class="primary-btn" @click="$emit('edit')">
        수정
      </button>
      <button type="button" class="secondary-btn" @click="$emit('delete')">
        삭제
      </button>
    </div>
  </div>

  <p v-else>게시글을 불러오는 중입니다.</p>
</template>
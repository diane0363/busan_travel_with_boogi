<script setup>
const props = defineProps({
  post: { type: Object, default: null },
})

const emit = defineEmits(['edit', 'delete'])
</script>

<template>
  <div v-if="post" class="board-detail">
    <div class="detail-header">
      <div>
        <p class="detail-category">여행 게시글</p>
        <h1>{{ post.title }}</h1>
      </div>
      <div class="detail-meta">
        <span>{{ post.author }}</span>
        <span>{{ new Date(post.createdAt).toLocaleString() }}</span>
        <span>조회 {{ post.viewCount }}</span>
      </div>
    </div>

    <div class="board-content">{{ post.content }}</div>

    <div class="detail-actions">
      <button type="button" class="primary-btn" @click="emit('edit')">수정</button>
      <button type="button" class="secondary-btn" @click="emit('delete')">삭제</button>
    </div>
  </div>

  <div v-else class="status-card">
    <h3>게시글을 불러오는 중입니다</h3>
  </div>
</template>
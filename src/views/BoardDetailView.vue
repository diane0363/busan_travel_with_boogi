<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BoardDetail from '@/components/board/BoardDetail.vue'

const route = useRoute()
const router = useRouter()
const post = ref({
  id: route.params.id,
  title: '게시글 상세 예시',
  content: '이곳에 게시글 내용이 표시됩니다.',
  author: '익명',
  createdAt: Date.now() - 1000 * 60 * 60 * 3,
  viewCount: 42,
})

function handleEdit() {
  router.push('/board/write')
}

function handleDelete() {
  console.log('게시글 삭제 요청')
}
</script>

<template>
  <section class="board-detail-view">
    <BoardDetail
      :post="post"
      @edit="handleEdit"
      @delete="handleDelete"
    />
  </section>
</template>
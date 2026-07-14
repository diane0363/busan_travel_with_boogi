<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import BoardForm from '@/components/board/BoardForm.vue'

const router = useRouter()
const initial = ref(null)

function handleSubmit(payload) {
  console.log('게시글 저장', payload)
  router.push('/board')
}

function handleCancel() {
  router.back()
}
</script>

<template>
  <section class="board-write-view">
    <div class="page-header">
      <div>
        <h1>게시글 작성</h1>
        <p class="subtitle">새 게시물을 작성하세요.</p>
      </div>
    </div>

    <BoardForm
      :initial="initial"
      @submit="handleSubmit"
      @cancel="handleCancel"
    />
  </section>
</template>
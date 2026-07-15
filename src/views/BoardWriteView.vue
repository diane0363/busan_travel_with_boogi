<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BoardForm from '@/components/board/BoardForm.vue'
import { createPost, getPostById, updatePost } from '@/utils/storage.js'

const route = useRoute()
const router = useRouter()

const initial = ref(null)
const isEditMode = ref(false)
const errorMessage = ref('')

function loadInitial() {
  const id = route.params.id
  if (!id) {
    initial.value = null
    isEditMode.value = false
    errorMessage.value = ''
    return
  }

  const existing = getPostById(id)
  if (existing) {
    initial.value = existing
    isEditMode.value = true
    errorMessage.value = ''
  } else {
    initial.value = null
    isEditMode.value = false
    errorMessage.value = '존재하지 않는 게시글입니다.'
  }
}

function handleSubmit(payload) {
  try {
    if (isEditMode.value) {
      updatePost(route.params.id, payload)
    } else {
      createPost(payload)
    }
    router.push('/board')
  } catch (error) {
    errorMessage.value = error.message
  }
}

function handleCancel() {
  router.back()
}

onMounted(loadInitial)
watch(() => route.params.id, loadInitial)
</script>

<template>
  <section class="board-write-view">
    <div class="page-header">
      <div>
        <h1>{{ isEditMode ? '게시글 수정' : '게시글 작성' }}</h1>
        <p class="subtitle">
          {{ isEditMode ? '기존 게시글을 수정하세요.' : '새 게시물을 작성하세요.' }}
        </p>
      </div>
    </div>

    <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>

    <BoardForm
      :initial="initial"
      :mode="isEditMode ? 'edit' : 'create'"
      @submit="handleSubmit"
      @cancel="handleCancel"
    />
  </section>
</template>
<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BoardDetail from '@/components/board/BoardDetail.vue'
import DeleteConfirmModal from '@/components/board/DeleteConfirmModal.vue'
import { deletePost, getPostById, increaseViewCount } from '@/utils/storage.js'
import CommentsSection from '@/components/board/CommentsSection.vue'

const route = useRoute()
const router = useRouter()

const post = ref(null)
const errorMessage = ref('')
const showDeleteModal = ref(false)

function loadPost() {
  const id = route.params.id
  const current = getPostById(id)

  if (!current) {
    post.value = null
    errorMessage.value = '존재하지 않는 게시글입니다.'
    return
  }

  increaseViewCount(id)
  post.value = getPostById(id)
  errorMessage.value = ''
}

function handleEdit() {
  if (!post.value) return
  router.push(`/board/write/${post.value.id}`)
}

function handleDelete() {
  showDeleteModal.value = true
}

function confirmDelete() {
  if (!post.value) return

  try {
    const deleted = deletePost(post.value.id)
    if (deleted) {
      router.push('/board')
    } else {
      errorMessage.value = '삭제할 수 없는 게시글입니다.'
    }
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    showDeleteModal.value = false
  }
}

function cancelDelete() {
  showDeleteModal.value = false
}

onMounted(loadPost)
watch(() => route.params.id, loadPost)
</script>

<template>
  <section class="board-detail-view">
    <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>

    <BoardDetail :post="post" @edit="handleEdit" @delete="handleDelete" />

    <!-- 댓글 섹션: post가 있을 때만 렌더 -->
    <CommentsSection v-if="post" :postId="post.id" />

    <DeleteConfirmModal
      :visible="showDeleteModal"
      title="게시글 삭제"
      message="이 게시글을 정말 삭제할까요?"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </section>
</template>
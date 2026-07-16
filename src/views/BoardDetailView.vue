<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BoardDetail from '@/components/board/BoardDetail.vue'
import DeleteConfirmModal from '@/components/board/DeleteConfirmModal.vue'
import { deletePost, getPostById, increaseViewCount } from '@/utils/storage.js'
import CommentsSection from '@/components/board/CommentsSection.vue'
import { getLikeCount, toggleLike, isLiked, isBookmarked, toggleBookmark } from '@/services/storageService.js'

const route = useRoute()
const router = useRouter()

const post = ref(null)
const errorMessage = ref('')
const showDeleteModal = ref(false)
const liked = ref(false)
const bookmarked = ref(false)
const likeCount = ref(0)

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

function syncReactionState() {
  if (!post.value) {
    liked.value = false
    bookmarked.value = false
    likeCount.value = 0
    return
  }

  liked.value = isLiked(post.value.id)
  bookmarked.value = isBookmarked(post.value.id)
  likeCount.value = getLikeCount(post.value.id)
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

function handleToggleLike() {
  if (!post.value) return
  toggleLike(post.value.id)
  liked.value = isLiked(post.value.id)
  likeCount.value = getLikeCount(post.value.id)
}

function handleToggleBookmark() {
  if (!post.value) return
  toggleBookmark(post.value.id)
  bookmarked.value = isBookmarked(post.value.id)
}

onMounted(loadPost)
watch(() => route.params.id, loadPost)
watch(post, syncReactionState)
</script>

<template>
  <section class="board-detail-view">
    <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>

    <BoardDetail
      :post="post"
      :liked="liked"
      :bookmarked="bookmarked"
      :likeCount="likeCount"
      @toggle-like="handleToggleLike"
      @toggle-bookmark="handleToggleBookmark"
      @edit="handleEdit"
      @delete="handleDelete"
    />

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
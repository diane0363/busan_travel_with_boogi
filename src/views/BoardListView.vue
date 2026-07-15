<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import BoardList from '@/components/board/BoardList.vue'
import DeleteConfirmModal from '@/components/board/DeleteConfirmModal.vue'
import { deletePost, getAllPosts } from '@/utils/storage.js'

const router = useRouter()

const posts = ref([])
const loading = ref(false)
const searchText = ref('')
const errorMessage = ref('')
const showDeleteModal = ref(false)
const targetPost = ref(null)

const filteredPosts = computed(() => {
  const query = searchText.value.trim().toLowerCase()
  if (!query) return posts.value

  return posts.value.filter((post) => {
    return (
      post.title.toLowerCase().includes(query) ||
      post.content.toLowerCase().includes(query) ||
      post.author.toLowerCase().includes(query)
    )
  })
})

function loadPosts() {
  loading.value = true
  errorMessage.value = ''

  try {
    posts.value = getAllPosts({ keyword: searchText.value, sort: 'latest' })
  } catch (error) {
    errorMessage.value = error.message
    posts.value = []
  } finally {
    loading.value = false
  }
}

function handleSelect(id) {
  router.push(`/board/${id}`)
}

function handleDelete(id) {
  const post = posts.value.find((item) => item.id === id)
  if (!post) return

  targetPost.value = post
  showDeleteModal.value = true
}

function confirmDelete() {
  if (!targetPost.value) return

  try {
    const deleted = deletePost(targetPost.value.id)
    if (deleted) {
      posts.value = posts.value.filter((post) => post.id !== targetPost.value.id)
    } else {
      errorMessage.value = '삭제할 수 없는 게시글입니다.'
    }
  } catch (error) {
    errorMessage.value = error.message
  } finally {
    showDeleteModal.value = false
    targetPost.value = null
  }
}

function cancelDelete() {
  showDeleteModal.value = false
  targetPost.value = null
}

function handleWrite() {
  router.push('/board/write')
}

onMounted(loadPosts)
watch(searchText, () => {
  loadPosts()
})
</script>

<template>
  <section class="board-list-view">
    <div class="page-header">
      <div>
        <h1>게시판</h1>
        <p class="subtitle">부산 여행 관련 게시물을 확인하세요.</p>
      </div>
      <button class="primary-btn" @click="handleWrite">글쓰기</button>
    </div>

    <div class="board-search">
      <input v-model="searchText" type="search" placeholder="제목/작성자/내용 검색" />
    </div>

    <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>

    <BoardList
      :posts="filteredPosts"
      :loading="loading"
      @select="handleSelect"
      @delete="handleDelete"
    />

    <DeleteConfirmModal
      :visible="showDeleteModal"
      title="게시글 삭제"
      message="이 게시글을 정말 삭제할까요?"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </section>
</template>
<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import BoardList from '@/components/board/BoardList.vue'

const router = useRouter()

const posts = ref([
  {
    id: '1',
    title: '첫 게시물',
    content: '부산 여행 계획을 함께 만들어봅시다.',
    author: '익명',
    createdAt: Date.now() - 1000 * 60 * 60,
    viewCount: 12,
  },
  {
    id: '2',
    title: '해운대 맛집 추천',
    content: '해운대 근처 맛집 리스트입니다.',
    author: '홍길동',
    createdAt: Date.now() - 1000 * 60 * 60 * 2,
    viewCount: 34,
  },
])

const loading = ref(false)
const searchText = ref('')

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

function handleSelect(id) {
  router.push(`/board/${id}`)
}

function handleDelete(id) {
  console.log('삭제:', id)
}

function handleWrite() {
  router.push('/board/write')
}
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
      <input
        v-model="searchText"
        type="search"
        placeholder="제목/작성자/내용 검색"
      />
    </div>

    <BoardList
      :posts="filteredPosts"
      :loading="loading"
      @select="handleSelect"
      @delete="handleDelete"
    />
  </section>
</template>
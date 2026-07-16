<template>
  <section class="comments-section">
    <h3>댓글 ({{ comments.length }})</h3>

    <div v-if="loading" class="status">로딩 중...</div>

    <div v-if="comments.length === 0 && !loading" class="status">첫 댓글을 남겨보세요.</div>

    <ul class="comment-list">
      <li v-for="c in comments" :key="c.id" class="comment-item">
        <div class="meta">
          <strong>{{ c.author }}</strong>
          <small>{{ formatTime(c.createdAt) }}</small>
        </div>
        <div class="content">{{ c.content }}</div>
      </li>
    </ul>

    <form class="comment-form" @submit.prevent="onSubmit">
      <input v-model="author" placeholder="이름 (선택)" />
      <textarea v-model="content" placeholder="댓글을 입력하세요" rows="3"></textarea>
      <div class="actions">
        <button type="submit" class="primary-btn" :disabled="submitting || !content.trim()">댓글 달기</button>
      </div>
    </form>
  </section>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { connectToComments, sendComment, fetchCommentsLocal } from '@/services/commentsService'

const props = defineProps({
  postId: { type: String, required: true },
})

const comments = ref([])
const loading = ref(true)
const submitting = ref(false)
const author = ref('')
const content = ref('')

let disconnectFn = null

function formatTime(ts) {
  try {
    const d = new Date(ts)
    return d.toLocaleString()
  } catch {
    return ''
  }
}

async function onSubmit() {
  if (!content.value.trim()) return
  submitting.value = true
  try {
    const created = await sendComment(props.postId, { author: author.value, content: content.value.trim() })
    // optimistic push (server/broadcast will also add)
    comments.value.push(created)
    content.value = ''
  } catch (err) {
    console.error('sendComment error', err)
    alert('댓글 전송에 실패했습니다.')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  // initial load from server/local will be delivered via onInitial
  const onInitial = (list) => {
    comments.value = Array.isArray(list) ? list.slice() : []
    loading.value = false
  }
  const onAdd = (c) => {
    // dedupe
    if (!comments.value.find((x) => x.id === c.id)) comments.value.push(c)
  }

  // attempt to connect (socket or local fallback)
  disconnectFn = connectToComments(props.postId, { onInitial, onAdd })

  // initial local fetch while socket connects quickly
  try {
    const local = fetchCommentsLocal(props.postId)
    if (local && local.length && comments.value.length === 0) {
      comments.value = local.slice()
      loading.value = false
    }
  } catch {
    // localStorage 접근 불가 환경은 무시
  }
})

onUnmounted(() => {
  if (typeof disconnectFn === 'function') disconnectFn()
})
</script>

<style scoped>
.comments-section {
  margin-top: 20px;
  border-top: 1px solid #eee;
  padding-top: 16px;
}
.comment-list {
  list-style: none;
  padding: 0;
  margin: 0 0 12px 0;
}
.comment-item {
  padding: 8px 0;
  border-bottom: 1px dashed #f0f0f0;
}
.comment-item .meta {
  display: flex;
  gap: 8px;
  align-items: baseline;
  font-size: 12px;
  color: #666;
}
.comment-item .content {
  margin-top: 6px;
  font-size: 14px;
}
.comment-form input,
.comment-form textarea {
  width: 100%;
  border: 1px solid #ddd;
  padding: 8px;
  border-radius: 4px;
  margin-bottom: 8px;
  font-size: 14px;
}
.actions {
  display: flex;
  justify-content: flex-end;
}
.primary-btn {
  background: #2d8cf0;
  color: white;
  border: none;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
}
.status {
  color: #888;
  font-size: 14px;
  margin-bottom: 8px;
}
</style>
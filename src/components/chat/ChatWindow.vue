<script setup>
import { sendChatMessage } from '@/services/recommendService'
import { onMounted, ref } from 'vue'

const messages = ref([])
const input = ref('')
const isLoading = ref(false)
const error = ref('')

const quickOptions = [
  { label: '바다', prompt: '부산에서 바다 보고 싶어요.' },
  { label: '야경', prompt: '부산 야경 좋은 곳 추천해줘.' },
  { label: '가족 여행', prompt: '부산 가족 여행하기 좋은 곳 추천해줘.' },
  { label: '힐링', prompt: '부산에서 힐링하기 좋은 곳 추천해줘.' },
  { label: '쇼핑', prompt: '부산 쇼핑하기 좋은 곳 추천해줘.' },
  { label: '문화', prompt: '부산 문화시설 위주로 추천해줘.' },
]

onMounted(() => {
  messages.value.push({
    role: 'assistant',
    content: '부산 여행 추천을 도와드릴게요. 아래 버튼을 누르거나, 직접 입력해보세요.',
  })
})

async function submitMessage(messageText) {
  const trimmed = messageText.trim()
  if (!trimmed || isLoading.value) return

  error.value = ''
  messages.value.push({ role: 'user', content: trimmed })
  input.value = ''
  isLoading.value = true

  try {
    const response = await sendChatMessage(messages.value)
    messages.value.push({
      role: 'assistant',
      content: response.reply,
      recommendations: response.recommendations || [],
    })
  } catch (err) {
    error.value = err?.message || '전송 실패'
    messages.value.push({
      role: 'assistant',
      content: '추천 요청 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.',
      status: 'error',
    })
  } finally {
    isLoading.value = false
  }
}

function handleSend() {
  submitMessage(input.value)
}

function handleQuickOption(prompt) {
  submitMessage(prompt)
}
</script>

<template>
  <div class="chat-window">
    <div class="chat-messages">
      <div v-for="(msg, idx) in messages" :key="idx" :class="['message', msg.role]">
        <p class="message-text">{{ msg.content }}</p>

        <div v-if="msg.recommendations?.length" class="recommendation-list">
          <div v-for="place in msg.recommendations" :key="place.id" class="recommendation-card">
            <div class="recommendation-title">{{ place.name }}</div>
            <div class="recommendation-meta">{{ place.categoryLabel }} · {{ place.address }}</div>
            <div class="recommendation-reason">{{ place.reason }}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="quick-options">
      <button
        v-for="option in quickOptions"
        :key="option.label"
        class="quick-option"
        :disabled="isLoading"
        @click="handleQuickOption(option.prompt)"
      >
        {{ option.label }}
      </button>
    </div>

    <div class="chat-input-area">
      <input
        v-model="input"
        placeholder="예: 바다 보고 싶다, 가족 여행 추천해줘"
        @keydown.enter.prevent="handleSend"
      />
      <button class="send-btn" :disabled="isLoading" @click="handleSend">
        {{ isLoading ? '⏳' : '전송' }}
      </button>
    </div>

    <div v-if="error" class="chat-error">{{ error }}</div>
  </div>
</template>

<style scoped>
.chat-window {
  width: min(360px, calc(100vw - 32px));
  max-height: 460px;
  display: flex;
  flex-direction: column;
  background: white;
  border-radius: 16px;
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.16);
  overflow: hidden;
}

.chat-messages {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  overflow-y: auto;
  background: #f8fafc;
}

.message {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 12px;
  line-height: 1.45;
  white-space: pre-wrap;
}

.message.user {
  align-self: flex-end;
  background: #2563eb;
  color: white;
}

.message.assistant {
  align-self: flex-start;
  background: white;
  color: #111827;
}

.message-text {
  margin: 0;
  font-size: 0.95rem;
}

.recommendation-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.recommendation-card {
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 8px 10px;
  background: #f9fafb;
}

.recommendation-title {
  font-weight: 700;
  margin-bottom: 2px;
}

.recommendation-meta {
  font-size: 0.82rem;
  color: #6b7280;
  margin-bottom: 4px;
}

.recommendation-reason {
  font-size: 0.88rem;
  color: #374151;
}

.quick-options {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 8px 8px 0;
  border-top: 1px solid #e5e7eb;
}

.quick-option {
  border: 1px solid #dbeafe;
  background: #eff6ff;
  color: #2563eb;
  border-radius: 999px;
  padding: 6px 10px;
  font-size: 0.82rem;
  cursor: pointer;
}

.quick-option:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.chat-input-area {
  display: flex;
  gap: 8px;
  padding: 8px;
}

.chat-input-area input {
  flex: 1;
  padding: 8px;
  border-radius: 8px;
  border: 1px solid #d1d5db;
}

.send-btn {
  padding: 8px 12px;
  border: none;
  background: #2563eb;
  color: white;
  border-radius: 8px;
  cursor: pointer;
}

.send-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.chat-error {
  color: #b42318;
  margin: 0 8px 8px;
  font-size: 0.9rem;
}
</style>

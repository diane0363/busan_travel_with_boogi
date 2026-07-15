<script setup>
import { ref } from 'vue'
import { sendChatMessage } from '@/services/openaiService'

const messages = ref([])
const input = ref('')
const isLoading = ref(false)
const error = ref('')

async function handleSend() {
  if (!input.value.trim() || isLoading.value) return
  error.value = ''
  const userMessage = input.value
  messages.value.push({ role: 'user', content: userMessage })
  input.value = ''
  isLoading.value = true
  try {
    const reply = await sendChatMessage(messages.value)
    messages.value.push({ role: 'assistant', content: reply })
  } catch (err) {
    error.value = err?.message || '전송 실패'
    messages.value.push({ role: 'assistant', content: 'Proxy 요청 실패: ' + error.value, status: 'error' })
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="chat-window">
    <div class="chat-messages">
      <p v-for="(msg, idx) in messages" :key="idx" :class="msg.role">
        {{ msg.content }}
      </p>
    </div>

    <div class="chat-input-area">
      <input
        v-model="input"
        placeholder="부산 여행에 대해 물어보세요"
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
.chat-input-area { display:flex; gap:8px; padding:8px; }
.chat-input-area input { flex:1; padding:8px; border-radius:6px; border:1px solid #ddd; }
.send-btn { padding:8px 12px; border:none; background:#2d6cdf; color:white; border-radius:6px; cursor:pointer; }
.send-btn:disabled { opacity:0.6; cursor:not-allowed; }
.chat-error { color:#b42318; margin-top:8px; }
</style>

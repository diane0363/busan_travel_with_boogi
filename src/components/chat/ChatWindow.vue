<script setup>
import { nextTick, onMounted, ref, watch } from 'vue'
import ChatBubble from '@/components/chat/ChatBubble.vue'
import { sendChatMessage } from '@/services/openaiService'
import { STORAGE_KEYS } from '@/utils/storage'

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['close'])

const messages = ref(loadHistory())
const input = ref('')
const isLoading = ref(false)
const error = ref('')
const messagesContainer = ref(null)

const recommendations = [
  '해운대 근처 맛집 알려줘',
  '광안리 야경 코스 추천해줘',
  '부산 축제 일정 알려줘',
  '감천문화마을 가는 법 알려줘',
]

function loadHistory() {
  if (typeof window === 'undefined') return []

  try {
    const saved = localStorage.getItem(STORAGE_KEYS.CHAT_HISTORY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

function saveHistory() {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEYS.CHAT_HISTORY, JSON.stringify(messages.value))
}

function createMessage(role, content, status = 'done') {
  return {
    id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    role,
    content,
    createdAt: Date.now(),
    status,
  }
}

function scrollToBottom() {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

watch(
  messages,
  () => {
    saveHistory()
    scrollToBottom()
  },
  { deep: true }
)

watch(isLoading, () => {
  scrollToBottom()
})

onMounted(() => {
  scrollToBottom()
})

function buildChatHistory() {
  return messages.value.map(({ role, content }) => ({ role, content }))
}

async function handleSend(text = input.value) {
  const trimmed = text?.trim()
  if (!trimmed) return

  error.value = ''
  messages.value.push(createMessage('user', trimmed))
  input.value = ''

  isLoading.value = true

  try {
    const reply = await sendChatMessage(buildChatHistory())
    messages.value.push(createMessage('assistant', reply))
  } catch (err) {
    const message = err?.message || '메시지 전송에 실패했습니다. 잠시 후 다시 시도해주세요.'
    messages.value.push(createMessage('assistant', message, 'error'))
    error.value = message
  } finally {
    isLoading.value = false
    scrollToBottom()
  }
}

function handleQuickReply(text) {
  handleSend(text)
}

function handleKeydown(event) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    handleSend(input.value)
  }
}
</script>

<template>
  <div class="chat-panel">
    <div class="chat-panel-header">
      <div>
        <strong>부산 여행 챗봇</strong>
        <p>여행 코스·맛집·축제까지 바로 물어보세요</p>
      </div>
      <button class="icon-btn" @click="emit('close')" aria-label="닫기">✕</button>
    </div>

    <div ref="messagesContainer" class="chat-messages">
      <div v-if="messages.length === 0" class="chat-empty">
        <p>어떤 부산 여행을 도와드릴까요?</p>
        <div class="chat-recommendation-list">
          <button
            v-for="item in recommendations"
            :key="item"
            class="chip"
            @click="handleQuickReply(item)"
          >
            {{ item }}
          </button>
        </div>
      </div>

      <template v-else>
        <ChatBubble v-for="msg in messages" :key="msg.id" :message="msg" />
        <div v-if="isLoading" class="chat-typing">
          <span></span><span></span><span></span>
        </div>
      </template>
    </div>

    <div v-if="error" class="chat-error">{{ error }}</div>

    <div class="chat-input-area">
      <textarea
        v-model="input"
        rows="2"
        placeholder="메시지를 입력하세요..."
        @keydown="handleKeydown"
      />
      <button class="send-btn" :disabled="isLoading" @click="handleSend">전송</button>
    </div>

    <div class="chat-recommendation-list">
      <button
        v-for="item in recommendations"
        :key="item"
        class="chip"
        @click="handleQuickReply(item)"
      >
        {{ item }}
      </button>
    </div>
  </div>
</template>
<script setup>
import { ref } from 'vue'
import { sendChatMessage } from '@/services/openaiService'

const messages = ref([])
const input = ref('')

async function handleSend() {
  if (!input.value.trim()) return
  const userMessage = input.value
  messages.value.push({ role: 'user', content: userMessage })
  input.value = ''

  const reply = await sendChatMessage(messages.value)
  messages.value.push({ role: 'assistant', content: reply })
}
</script>

<template>
  <div class="chat-window">
    <div class="chat-messages">
      <p v-for="(msg, idx) in messages" :key="idx" :class="msg.role">
        {{ msg.content }}
      </p>
    </div>
    <input v-model="input" placeholder="부산 여행에 대해 물어보세요" @keyup.enter="handleSend" />
  </div>
</template>

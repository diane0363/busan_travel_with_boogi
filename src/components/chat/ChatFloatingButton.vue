<script setup>
import { ref } from 'vue'
import ChatWindow from '@/components/chat/ChatWindow.vue'

const isOpen = ref(false)
</script>

<template>
  <div class="chat-floating">
    <ChatWindow v-if="isOpen" />
    <button class="chat-toggle-btn" @click="isOpen = !isOpen">💬</button>
  </div>
</template>

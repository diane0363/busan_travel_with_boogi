<script setup>
import { ref } from 'vue'
import ChatWindow from '@/components/chat/ChatWindow.vue'

const isOpen = ref(false)
</script>

<template>
  <div class="chat-floating">
    <transition name="chat-panel-fade">
      <ChatWindow v-if="isOpen" :is-open="isOpen" @close="isOpen = false" />
    </transition>

    <button class="chat-toggle-btn" :aria-expanded="isOpen" @click="isOpen = !isOpen">
      <span v-if="isOpen">✕</span>
      <span v-else>💬</span>
    </button>
  </div>
</template>

<style scoped>
/* 기존 스타일 유지 (생략 가능) */
.chat-floating { position: fixed; right: 20px; bottom: 20px; z-index:1200; display:flex; flex-direction:column; align-items:flex-end; gap:10px;}
.chat-toggle-btn { width:56px;height:56px;border-radius:999px;background:#2563eb;color:#fff;border:none;box-shadow:0 8px 20px rgba(37,99,235,0.18);cursor:pointer;font-size:20px;display:inline-flex;align-items:center;justify-content:center;}
</style>

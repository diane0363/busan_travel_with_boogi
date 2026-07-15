<script setup>
import { ref } from 'vue'

const isOpen = ref(false)
const ChatWindowComp = ref(null)
const loadError = ref('')

// 동적으로 컴포넌트 로드 (오류 발생 시 캡처)
async function ensureChatWindow() {
  if (ChatWindowComp.value || loadError.value) return
  try {
    const mod = await import('@/components/chat/ChatWindow.vue')
    ChatWindowComp.value = mod.default ?? mod
    loadError.value = ''
  } catch (err) {
    console.error('Failed to load ChatWindow:', err)
    loadError.value = err?.message || String(err)
  }
}

function toggle() {
  isOpen.value = !isOpen.value
  if (isOpen.value) ensureChatWindow()
}
</script>

<template>
  <div class="chat-floating">
    <transition name="chat-panel-fade">
      <!-- 동적 컴포넌트가 준비되면 렌더, 준비중이면 로딩, 실패면 에러 표시 -->
      <component
        v-if="isOpen && ChatWindowComp"
        :is="ChatWindowComp"
        class="chat-panel"
        :is-open="isOpen"
        @close="isOpen = false"
      />
      <div v-else-if="isOpen && !ChatWindowComp && !loadError" class="chat-panel" style="padding:16px;">
        로딩 중...
      </div>
      <div v-else-if="isOpen && loadError" class="chat-panel" style="padding:16px; color:#b91c1c;">
        챗봇을 불러오지 못했습니다: {{ loadError }}<br/>
        (콘솔 로그 확인 필요)
      </div>
    </transition>

    <button class="chat-toggle-btn" :aria-expanded="isOpen" @click="toggle">
      <span v-if="isOpen">✕</span>
      <span v-else>💬</span>
    </button>
  </div>
</template>

<style scoped>
.chat-floating {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 1200;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
}
.chat-toggle-btn {
  width: 56px;
  height: 56px;
  border-radius: 999px;
  background: #2563eb;
  color: #fff;
  border: none;
  box-shadow: 0 8px 20px rgba(37,99,235,0.18);
  cursor: pointer;
  font-size: 20px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.chat-panel {
  width: 320px;
  max-height: 70vh;
  background: white;
  border-radius: 12px;
  box-shadow: 0 12px 40px rgba(2,6,23,0.2);
  overflow: hidden;
}
@media (max-width: 600px) {
  .chat-floating { right: 12px; bottom: 12px; }
  .chat-panel { width: min(92vw, 320px); max-height: 78vh; }
}
</style>

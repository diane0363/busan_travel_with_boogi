<script setup>
defineProps({
  message: {
    type: Object,
    required: true,
  },
})
</script>

<template>
  <div class="chat-bubble-row" :class="message.role">
    <div class="chat-bubble" :class="[message.role, message.status === 'error' ? 'error' : '']">
      <template v-if="message.status === 'error'">
        <strong>⚠️</strong> {{ message.content }}
      </template>
      <template v-else>
        {{ message.content }}
      </template>
    </div>
  </div>
</template>

<script setup>
import AppHeader from '@/components/common/AppHeader.vue'
import ChatFloatingButton from '@/components/chat/ChatFloatingButton.vue'
</script>

<template>
  <AppHeader />
  <RouterView />
  <ChatFloatingButton />
</template>

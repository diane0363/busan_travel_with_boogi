<script setup>
const props = defineProps({
  post: { type: Object, required: true },
})
const emit = defineEmits(['select', 'delete'])
</script>

<template>
  <article class="board-item">
    <div @click="$emit('select', post.id)">
      <h2>{{ post.title }}</h2>
      <p>{{ post.author }} · {{ new Date(post.createdAt).toLocaleDateString() }}</p>
    </div>
    <button @click="$emit('delete', post.id)">삭제</button>
  </article>
</template>
<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  initial: { type: Object, default: null },
  mode: { type: String, default: 'create' },
})

const emit = defineEmits(['submit', 'cancel'])

const title = ref(props.initial?.title || '')
const author = ref(props.initial?.author || '익명')
const content = ref(props.initial?.content || '')

watch(
  () => props.initial,
  (value) => {
    title.value = value?.title || ''
    author.value = value?.author || '익명'
    content.value = value?.content || ''
  }
)

function onSubmit() {
  emit('submit', {
    title: title.value.trim(),
    author: author.value.trim(),
    content: content.value.trim(),
  })
}
</script>

<template>
  <form class="board-form" @submit.prevent="onSubmit">
    <label>
      제목
      <input v-model="title" type="text" maxlength="50" required />
    </label>

    <label>
      작성자
      <input v-model="author" type="text" maxlength="20" />
    </label>

    <label>
      내용
      <textarea v-model="content" rows="10" maxlength="2000" required></textarea>
    </label>

    <p class="form-hint">제목은 1~50자, 내용은 1~2000자까지 입력할 수 있습니다.</p>

    <div class="form-actions">
      <button type="submit" class="primary-btn">
        {{ mode === 'edit' ? '수정 완료' : '저장' }}
      </button>
      <button type="button" class="secondary-btn" @click="emit('cancel')">취소</button>
    </div>
  </form>
</template>
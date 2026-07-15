// src/services/openaiService.js (임시 스텁 — 실제 OpenAI 호출 대신 고정 응답)
export async function sendChatMessage(history) {
  console.log('sendChatMessage called. history:', history)
  // 간단한 지연과 샘플 응답
  await new Promise((r) => setTimeout(r, 300))
  return '테스트 응답: 챗봇 기능(임시 모드)이 동작합니다. (실제 OpenAI 연동은 비활성화됨)'
}
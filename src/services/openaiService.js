// src/services/openaiService.js
const PROXY_ENDPOINT = '/.netlify/functions/openai-proxy';

const SYSTEM_PROMPT = `당신은 부산 여행 전문 가이드입니다. 부산의 관광지, 축제, 맛집, 교통 정보를 바탕으로
친절하고 구체적으로 답변하세요. 부산과 관련 없는 질문에는 부산 여행과 연관 지어 답변을 유도하세요.
요청에 사용한 데이터 항목(id/title)을 응답 끝에 '참조:'로 표기하세요.`;

export async function sendChatMessage(history) {
  const body = {
    model: 'gpt-5-mini',
    messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...history],
  };

  const res = await fetch(PROXY_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error(`Proxy 요청 실패: ${res.status}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? '';
}
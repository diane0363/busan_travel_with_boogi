const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions'
const API_KEY = import.meta.env.VITE_OPENAI_API_KEY

const SYSTEM_PROMPT = `당신은 부산 여행 전문 가이드입니다. 부산의 관광지, 축제, 맛집, 교통 정보를 바탕으로
친절하고 구체적으로 답변하세요. 부산과 관련 없는 질문에는 부산 여행과 연관 지어 답변을 유도하세요.`

export async function sendChatMessage(history) {
  if (!API_KEY) {
    return '현재 OpenAI API 키가 설정되지 않아 실제 응답 대신 안내 메시지를 반환합니다. 환경 변수 VITE_OPENAI_API_KEY 를 등록해 주세요.'
  }

  const response = await fetch(OPENAI_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...history],
    }),
  })

  if (!response.ok) {
    throw new Error(`OpenAI API 요청 실패: ${response.status}`)
  }

  const data = await response.json()
  return data.choices[0].message.content
}

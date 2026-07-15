// netlify/functions/openai-proxy.cjs
const fetchFn = globalThis.fetch || require('node-fetch');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const resp = await fetchFn('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify(body),
    });

    // 항상 텍스트로 읽어서 안전하게 처리
    const text = await resp.text();
    let parsed;
    try { parsed = JSON.parse(text); } catch (e) { parsed = text; }

    // 콘솔에 상세 로깅(로컬 netlify dev 콘솔에서 확인 가능)
    console.log('[openai-proxy] status:', resp.status, resp.statusText);
    console.log('[openai-proxy] response body:', parsed);

    const isProd = process.env.NODE_ENV === 'production';

    // 에러면 디버그 정보(로컬 한정)와 함께 반환
    if (!resp.ok) {
      const safeBody = isProd ? { error: 'Upstream request failed' } : { error: parsed };
      return {
        statusCode: resp.status,
        body: JSON.stringify(safeBody),
        headers: { 'Content-Type': 'application/json' },
      };
    }

    // 성공이면 OpenAI가 준 원본 JSON 문자열을 그대로 반환
    return {
      statusCode: resp.status,
      body: text,
      headers: { 'Content-Type': 'application/json' },
    };
  } catch (err) {
    console.error('[openai-proxy] unexpected error', err);
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
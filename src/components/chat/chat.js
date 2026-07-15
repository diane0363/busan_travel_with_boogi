const SYSTEM_PROMPT = `당신은 부산 여행 안내 전문가입니다. 답변은 친절하고 간결하게 작성하세요. 이용 가능 시간·교통·예상 소요시간·주의사항을 명확히 표기하세요. 요청한 정보가 제공된 데이터에 없거나 확실하지 않으면 추측해서 답하지 말고 '제공된 정보로는 확인할 수 없습니다'라고 답하십시오. 개인 정보, 결제 정보 요청 등 민감한 요청은 거부하세요.`;

const NETLIFY_FN = '/.netlify/functions/openai-proxy';
const MAX_CONTEXT_ITEMS = 5;
const MAX_HISTORY_TURNS = 6;
const REQUEST_TIMEOUT_MS = 15000;
const MAX_RETRIES = 3;
const BACKOFF_BASE_MS = 800;

function extractKeywords(text) {
  const stopwords = new Set(['은','는','이','가','을','를','에','의','와','과','하다','합니다','해요','으로','에서','요']);
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .map(s => s.trim())
    .filter(s => s && !stopwords.has(s));
}

function scoreDocByKeywords(docText, keywords) {
  const text = docText.toLowerCase();
  let score = 0;
  for (const k of keywords) {
    if (text.includes(k)) score += 1;
  }
  return score;
}

function selectTopNByKeywords(question, dataset, n = MAX_CONTEXT_ITEMS) {
  if (!dataset || !dataset.length) return [];
  const keywords = extractKeywords(question);
  if (!keywords.length) return [];
  const scored = dataset.map(item => ({
    item,
    score: scoreDocByKeywords(JSON.stringify(item), keywords)
  }));
  scored.sort((a,b) => b.score - a.score);
  const filtered = scored.filter(s => s.score > 0).slice(0, n).map(s => s.item);
  return filtered;
}

function trimHistory(history = [], maxTurns = MAX_HISTORY_TURNS) {
  if (!Array.isArray(history)) return [];
  return history.slice(-maxTurns);
}

async function fetchWithTimeout(url, options = {}, timeoutMs = REQUEST_TIMEOUT_MS) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    return res;
  } finally {
    clearTimeout(id);
  }
}

function sleep(ms){ return new Promise(r => setTimeout(r, ms)); }

export async function sendChat({ question, dataset = [], history = [], model = 'gpt-4o-mini' }) {
  if (!question) throw new Error('question required');

  const contextItems = selectTopNByKeywords(question, dataset, MAX_CONTEXT_ITEMS);

  const injectedContextText = contextItems.length
    ? `참고 데이터(상위 ${contextItems.length}건):\n` + contextItems.map((d,i)=>`${i+1}. ${d.title || d.id || ''}\n${d.description || JSON.stringify(d)}`).join('\n\n')
    : '참고 데이터 없음';

  const msgs = [];
  msgs.push({ role: 'system', content: SYSTEM_PROMPT });
  msgs.push({ role: 'system', content: injectedContextText });

  const trimmed = trimHistory(history, MAX_HISTORY_TURNS);
  for (const m of trimmed) msgs.push(m);

  msgs.push({ role: 'user', content: question });

  const body = { model, messages: msgs };

  let attempt = 0;
  while (attempt <= MAX_RETRIES) {
    attempt++;
    try {
      const res = await fetchWithTimeout(NETLIFY_FN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }, REQUEST_TIMEOUT_MS);

      if (!res) throw new Error('No response');

      if (res.status === 429) {
        if (attempt > MAX_RETRIES) {
          return { ok: false, error: 'Rate limited (max retries exceeded)', status: 429 };
        }
        const backoff = BACKOFF_BASE_MS * Math.pow(2, attempt-1);
        await sleep(backoff + Math.random()*200);
        continue;
      }

      if (!res.ok) {
        const text = await res.text();
        return { ok: false, error: text || 'Request failed', status: res.status };
      }

      const data = await res.json();
      return { ok: true, data, status: res.status };
    } catch (err) {
      if (err.name === 'AbortError') {
        return { ok: false, error: 'Request timeout', status: 408 };
      }
      if (attempt > MAX_RETRIES) {
        return { ok: false, error: err.message || 'Unexpected error', status: 500 };
      }
      const backoff = BACKOFF_BASE_MS * Math.pow(2, attempt-1);
      await sleep(backoff + Math.random()*200);
    }
  }
  return { ok: false, error: 'Failed after retries', status: 500 };
}
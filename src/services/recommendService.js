const PLACE_FILES = [
  { path: '/data/부산_관광지.json', category: 'attraction', label: '부산 명소' },
  { path: '/data/부산_문화시설.json', category: 'culture', label: '문화시설' },
  { path: '/data/부산_쇼핑.json', category: 'shopping', label: '쇼핑' },
  { path: '/data/부산_숙박.json', category: 'lodging', label: '숙박' },
]

const CATEGORY_LABELS = {
  attraction: '부산 명소',
  culture: '문화시설',
  shopping: '쇼핑',
  lodging: '숙박',
}

let cachedPlaces = null
let pendingPlaces = null

function normalizePlace(item, index, category, typeLabel) {
  const tags = [item.cat1, item.cat2, item.cat3].filter(Boolean)
  const name = item.title || '이름 없음'
  const address = item.addr1 || '주소 없음'

  return {
    id: item.contentid || `${category}-${index + 1}`,
    name,
    address,
    category,
    typeLabel,
    tags,
    description: item.overview || '',
  }
}

async function loadPlaces() {
  if (cachedPlaces) return cachedPlaces
  if (pendingPlaces) return pendingPlaces

  pendingPlaces = (async () => {
    const responses = await Promise.all(
      PLACE_FILES.map(async ({ path, category, label }) => {
        const response = await fetch(path)
        if (!response.ok) {
          throw new Error(`${label} 데이터를 불러오지 못했습니다.`)
        }

        const data = await response.json()
        return (data.items || [])
          .slice(0, 10)
          .map((item, index) => normalizePlace(item, index, category, label))
      }),
    )

    cachedPlaces = responses.flat()
    return cachedPlaces
  })()

  try {
    return await pendingPlaces
  } finally {
    pendingPlaces = null
  }
}

export function extractPreferences(text = '') {
  const normalized = text.toLowerCase()
  const keywords = []
  const categories = []

  if (/(바다|해변|해운대|광안|다대|송도|해수욕장|바닷가)/.test(normalized)) {
    keywords.push('바다')
  }
  if (/(야경|밤|야시장|불빛|불꽃)/.test(normalized)) {
    keywords.push('야경')
  }
  if (/(가족|아이|어린이|kids|child)/.test(normalized)) {
    keywords.push('가족')
  }
  if (/(커플|데이트|로맨틱|분위기)/.test(normalized)) {
    keywords.push('데이트')
  }
  if (/(힐링|산책|조용|쉼|휴식)/.test(normalized)) {
    keywords.push('힐링')
  }
  if (/(쇼핑|시장|상가|백화점)/.test(normalized)) {
    keywords.push('쇼핑')
  }
  if (/(문화|전시|미술|공연|박물관|예술)/.test(normalized)) {
    keywords.push('문화')
  }
  if (/(맛집|먹거리|음식|국밥|회|해산물)/.test(normalized)) {
    keywords.push('맛집')
  }

  if (/(숙박|호텔|펜션|머물|하루|stay)/.test(normalized)) {
    categories.push('lodging')
  }
  if (/(명소|관광|사진|카페|산책)/.test(normalized)) {
    categories.push('attraction')
  }
  if (/(문화시설|전시|박물관|미술관|공연)/.test(normalized)) {
    categories.push('culture')
  }
  if (/(쇼핑|시장|상가)/.test(normalized)) {
    categories.push('shopping')
  }

  return { keywords, categories }
}

function scorePlace(place, preferences) {
  const { keywords = [], categories = [] } = preferences
  let score = 0
  const name = place.name.toLowerCase()
  const address = place.address.toLowerCase()
  const tags = place.tags.join(' ').toLowerCase()
  const text = `${name} ${address} ${tags}`

  if (categories.includes(place.category)) score += 5
  if (categories.length === 0 && place.category === 'attraction') score += 1

  keywords.forEach((keyword) => {
    if (text.includes(keyword.toLowerCase())) score += 3
  })

  if (place.category === 'lodging' && keywords.includes('힐링')) score += 1
  if (place.category === 'shopping' && keywords.includes('쇼핑')) score += 2
  if (place.category === 'culture' && keywords.includes('문화')) score += 2

  return score
}

export function pickRecommendations(places, message = '') {
  const preferences = extractPreferences(message)
  const scored = places
    .map((place) => ({ ...place, score: scorePlace(place, preferences) }))
    .sort((a, b) => b.score - a.score)

  const top = scored.filter((place) => place.score > 0).slice(0, 3)
  if (top.length > 0) {
    return top.map((place) => ({
      ...place,
      categoryLabel: CATEGORY_LABELS[place.category] || place.category,
      reason: buildReason(place, preferences),
    }))
  }

  return scored.slice(0, 3).map((place) => ({
    ...place,
    categoryLabel: CATEGORY_LABELS[place.category] || place.category,
    reason: buildReason(place, preferences),
  }))
}

function buildReason(place, preferences) {
  const { keywords = [] } = preferences
  const parts = []

  if (keywords.includes('바다')) parts.push('바다 분위기와 잘 어울립니다')
  if (keywords.includes('야경')) parts.push('야경 감상이 좋습니다')
  if (keywords.includes('가족')) parts.push('가족 여행객에게 적합합니다')
  if (keywords.includes('데이트')) parts.push('데이트 코스로 만족도가 높습니다')
  if (keywords.includes('힐링')) parts.push('잔잔하게 쉬기 좋습니다')
  if (keywords.includes('쇼핑')) parts.push('쇼핑과 연결하기 좋습니다')
  if (keywords.includes('문화')) parts.push('문화 체험 요소가 있습니다')
  if (keywords.includes('맛집')) parts.push('먹거리와 연계하기 좋습니다')

  if (parts.length === 0) {
    return `${place.typeLabel} 중에서 여행 초보에게 추천하기 좋은 곳입니다.`
  }

  return parts.join(' · ')
}

function buildReply(message, recommendations) {
  const trimmed = message.trim()
  const intro = trimmed
    ? `“${trimmed}”에 맞춰 부산 여행지 ${recommendations.length}곳을 골라봤어요.`
    : '어떤 분위기의 부산 여행을 원하시는지 말해 주세요.'

  const list = recommendations
    .map((place) => `- ${place.name} (${place.categoryLabel}) : ${place.reason}`)
    .join('\n')

  const followUp =
    '원하면 제가 바다, 야경, 가족 여행, 힐링, 쇼핑처럼 세부 분위기까지 더 맞춰서 추천해드릴게요.'

  return `${intro}\n\n${list}\n\n${followUp}`
}

export async function sendChatMessage(history = []) {
  await new Promise((resolve) => setTimeout(resolve, 300))

  const lastUserMessage =
    [...history].reverse().find((message) => message.role === 'user')?.content || ''
  const places = await loadPlaces()
  const recommendations = pickRecommendations(places, lastUserMessage)

  return {
    reply: buildReply(lastUserMessage, recommendations),
    recommendations,
    intent: 'recommend',
  }
}

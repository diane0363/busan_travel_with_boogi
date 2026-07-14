/**
 * @typedef {Object} Post
 * @property {string} id         - crypto.randomUUID()
 * @property {string} title      - 1~50자, 필수
 * @property {string} content    - 1~2000자, 필수
 * @property {string} author     - 1~20자, 기본값 '익명'
 * @property {number} createdAt  - Date.now() (숫자! ISO문자열 아님)
 * @property {number} updatedAt
 * @property {number} viewCount  - 기본값 0
 */

/**
 * @typedef {Object} BusanPlace   - 부산 공공데이터 정규화 결과
 * @property {string} id
 * @property {string} name
 * @property {'restaurant'|'attraction'|'cafe'} category
 * @property {string} address
 * @property {number} lat
 * @property {number} lng
 * @property {string} description
 * @property {string[]} tags      - 검색/필터용 키워드
 */

/**
 * @typedef {Object} ChatMessage
 * @property {string} id
 * @property {'user'|'assistant'} role
 * @property {string} content
 * @property {number} createdAt
 * @property {'sending'|'done'|'error'} status
 */
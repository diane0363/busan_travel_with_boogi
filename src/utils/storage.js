/**
 * 게시판 LocalStorage 모듈
 *
 * 📌 사용하는 쪽 규칙
 *    - 이 모듈은 view(페이지) 레벨에서만 호출합니다. 자식 컴포넌트 직접 호출 금지.
 *    - 함수 시그니처는 임의로 바꾸지 않습니다. 변경 필요 시 팀 채팅 공유 후 docs/CONTRACTS.md 수정.
 */

/** @typedef {import('../type.js').Post} Post */

// ─────────────────────────────────────────────
// 상수
// ─────────────────────────────────────────────
export const STORAGE_KEYS = {
    POSTS: 'busan:posts',
    CHAT_HISTORY: 'busan:chat-history',
};

/** storage 계층 전용 에러. 호출하는 쪽은 code로 분기해서 UI 처리 */
export class StorageError extends Error {
    /**
     * @param {'NOT_FOUND'|'INVALID_INPUT'|'QUOTA_EXCEEDED'|'PARSE_ERROR'} code
     * @param {string} message
     */
    constructor(code, message) {
        super(message);
        this.name = 'StorageError';
        this.code = code;
    }
}

// ─────────────────────────────────────────────
// 초기 시드 데이터 — localStorage에 POSTS 키가 아예 없을 때만 최초 1회 주입
// ─────────────────────────────────────────────

/** @returns {Post[]} */
function createSeedPosts() {
    const now = Date.now();
    return [
        {
            id: 'post-001',
            title: '해운대 야경 보고 왔습니다',
            content: '동백섬 산책로 따라 걷다 보면 광안대교가 한눈에 들어와요. 밤 9시쯤이 제일 예뻤습니다.',
            author: '수빈',
            createdAt: now - 1000 * 60 * 60 * 24 * 2,
            updatedAt: now - 1000 * 60 * 60 * 24 * 2,
            viewCount: 12,
        },
        {
            id: 'post-002',
            title: '부산 돼지국밥 맛집 추천받아요',
            content: '서면 근처에서 갈 만한 곳 있을까요? 진한 국물 좋아합니다.',
            author: '익명',
            createdAt: now - 1000 * 60 * 60 * 5,
            updatedAt: now - 1000 * 60 * 60 * 5,
            viewCount: 34,
        },
        {
            id: 'post-003',
            title: '감천문화마을 주차 팁',
            content: '마을 안까지 차 몰고 들어가지 마세요. 아래쪽 공영주차장에 대고 걸어 올라가는 게 낫습니다.',
            author: '주희',
            createdAt: now - 1000 * 60 * 30,
            updatedAt: now - 1000 * 60 * 30,
            viewCount: 3,
        },
    ];
}

// ─────────────────────────────────────────────
// localStorage read/write 내부 헬퍼 — 파싱 실패·용량 초과를 StorageError로 변환
// ─────────────────────────────────────────────

/** @returns {Post[]} */
function readPosts() {
    const raw = localStorage.getItem(STORAGE_KEYS.POSTS);

    if (raw === null) {
        const seed = createSeedPosts();
        writePosts(seed);
        return seed;
    }

    try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
            throw new Error('배열이 아님');
        }
        return parsed;
    } catch {
        throw new StorageError('PARSE_ERROR', '저장된 게시글 데이터를 읽을 수 없습니다.');
    }
}

/** @param {Post[]} posts */
function writePosts(posts) {
    try {
        localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
    } catch (err) {
        if (err instanceof DOMException && (err.name === 'QuotaExceededError' || err.code === 22)) {
            throw new StorageError('QUOTA_EXCEEDED', '저장 공간이 부족합니다. 기존 게시글을 정리해주세요.');
        }
        throw err;
    }
}

// ─────────────────────────────────────────────
// 공개 API
// ─────────────────────────────────────────────

/**
 * 게시글 전체 조회
 * @param {{ sort?: 'latest'|'oldest', keyword?: string }} [options]
 * @returns {Post[]} 결과 없으면 빈 배열. 절대 null 반환 안 함.
 */
export function getAllPosts(options = {}) {
    const { sort = 'latest', keyword = '' } = options;

    let result = readPosts();

    if (keyword.trim()) {
        const kw = keyword.trim().toLowerCase();
        result = result.filter(
            (p) => p.title.toLowerCase().includes(kw) || p.content.toLowerCase().includes(kw)
        );
    }

    result.sort((a, b) => (sort === 'latest' ? b.createdAt - a.createdAt : a.createdAt - b.createdAt));

    return result;
}

/**
 * 단건 조회 (조회수는 증가시키지 않음 — increaseViewCount 별도 호출)
 * @param {string} id
 * @returns {Post|null} 없으면 null
 */
export function getPostById(id) {
    return readPosts().find((p) => p.id === id) ?? null;
}

/**
 * 조회수 +1. 상세 페이지 진입 시 호출.
 * @param {string} id
 * @returns {void}
 */
export function increaseViewCount(id) {
    const posts = readPosts();
    const post = posts.find((p) => p.id === id);
    if (!post) return;

    post.viewCount += 1;
    writePosts(posts);
}

/**
 * 게시글 생성. id / createdAt / updatedAt / viewCount는 내부에서 채웁니다.
 * @param {{ title: string, content: string, author?: string }} input
 * @returns {Post} 생성된 게시글
 * @throws {StorageError} INVALID_INPUT
 */
export function createPost(input) {
    const title = input?.title?.trim();
    const content = input?.content?.trim();

    if (!title || !content) {
        throw new StorageError('INVALID_INPUT', '제목과 내용은 필수입니다.');
    }
    if (title.length > 50) {
        throw new StorageError('INVALID_INPUT', '제목은 50자 이내로 입력해주세요.');
    }
    if (content.length > 2000) {
        throw new StorageError('INVALID_INPUT', '내용은 2000자 이내로 입력해주세요.');
    }

    const now = Date.now();
    /** @type {Post} */
    const post = {
        id: crypto.randomUUID(),
        title,
        content,
        author: input.author?.trim() || '익명',
        createdAt: now,
        updatedAt: now,
        viewCount: 0,
    };

    const posts = readPosts();
    posts.push(post);
    writePosts(posts);

    return post;
}

/**
 * 게시글 수정
 * @param {string} id
 * @param {Partial<Pick<Post, 'title'|'content'|'author'>>} patch
 * @returns {Post} 갱신된 게시글
 * @throws {StorageError} NOT_FOUND
 */
export function updatePost(id, patch) {
    const posts = readPosts();
    const post = posts.find((p) => p.id === id);
    if (!post) {
        throw new StorageError('NOT_FOUND', '존재하지 않는 게시글입니다.');
    }

    Object.assign(post, patch, { updatedAt: Date.now() });
    writePosts(posts);

    return post;
}

/**
 * 게시글 삭제
 * @param {string} id
 * @returns {boolean} 삭제 성공 여부 (없던 글이면 false)
 */
export function deletePost(id) {
    const posts = readPosts();
    const before = posts.length;
    const remaining = posts.filter((p) => p.id !== id);

    if (remaining.length === before) return false;

    writePosts(remaining);
    return true;
}

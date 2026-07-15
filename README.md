# 부산 여행 대시보드

부산 공공데이터(TourAPI 4.0)와 게시판·챗봇을 결합한 여행 정보 대시보드.

## 기술 스택

- Vite + Vue 3 (`<script setup>`)
- vue-router

## 폴더 구조

```
src/
  components/   # 재사용 컴포넌트 (board, chat, common, map)
  views/        # 라우트 단위 페이지
  composables/  # 재사용 로직 (use*)
  services/     # 외부 API 연동 (openaiService 등)
  utils/        # 순수 유틸 (storage 등)
  router/       # vue-router 설정
public/data/    # 부산 공공데이터 원본 + 정규화 결과 (SCHEMA.md, SOURCE.md 참고)
scripts/        # 빌드 타임 스크립트 (build-data.mjs)
```

## 실행 방법

```bash
npm install
cp .env.example .env   # VITE_OPENAI_API_KEY 값 채우기
npm run dev
```

| 명령 | 설명 |
|------|------|
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | 프로덕션 빌드 |
| `npm run preview` | 빌드 결과 미리보기 |
| `npm run build:data` | `public/data/부산_*.json` 원본을 `spots.json`/`festivals.json`으로 정규화 |
| `npm run lint` | ESLint 검사 + 자동 수정 |
| `npm run format` | Prettier로 전체 포맷 |

## 환경 변수

`.env.example` 참고. 로컬에서는 `.env`로 복사해 사용 (git에 커밋되지 않음).

| 변수 | 설명 |
|------|------|
| `VITE_OPENAI_API_KEY` | 챗봇 위젯이 호출하는 OpenAI Chat Completions API 키 |

## 데이터 출처

부산 공공데이터는 한국관광공사 TourAPI 4.0(공공누리 제3유형)을 사용합니다. 자세한 내용은 `public/data/SOURCE.md`, `public/data/SCHEMA.md` 참고.

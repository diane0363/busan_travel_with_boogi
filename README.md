# 부산 여행 대시보드

부산 관광 정보를 한 곳에서 확인하고, 여행 게시판과 챗봇을 함께 사용할 수 있는 Vue 3 기반 대시보드입니다.

## 구현된 기능

- 부산 관광지/숙박/문화시설/쇼핑 정보를 메인 화면에서 확인
- 카테고리 필터와 검색을 통한 장소 탐색
- 게시판 CRUD(목록, 상세, 작성, 수정, 삭제)
  - 작성 시 입력한 비밀번호로만 수정/삭제 가능 (SHA-256 해시로 저장)
  - 게시글 조회수 증가 (같은 브라우저 세션에서 같은 글은 1회만 카운트)
- 좋아요 / 북마크
- 댓글 기능 (LocalStorage + BroadcastChannel 기반 브라우저 간 동기화)
- 챗봇 위젯 (키워드 매칭 기반 로컬 추천 로직, OpenAI 등 외부 LLM 연동은 되어 있지 않음)

## 기술 스택

- Vite + Vue 3
- Vue Router
- ES Modules 기반 구조
- LocalStorage / SessionStorage 기반 데이터 저장 (별도 백엔드 없음)

## 폴더 구조

```text
src/
  components/
    board/      # 게시판 UI 컴포넌트 (PasswordModal, DeleteConfirmModal 등)
    chat/       # 챗봇 UI
    common/     # 공통 헤더/푸터
    map/        # 지도/장소 리스트 UI
  views/        # 페이지 단위 뷰
  services/     # 외부 API/서비스 로직 (recommendService, storageService, commentsService)
  utils/        # 게시글 저장소(storage.js) 및 유틸 함수
  router/       # 라우터 설정
public/
  data/         # 부산 공공데이터 JSON 및 설명 문서
scripts/        # 데이터 정규화용 스크립트
```

## 실행 방법

```bash
npm install
npm run dev
```

개발 서버가 실행되면 브라우저에서 앱을 확인할 수 있습니다.

## 사용 가능한 스크립트

| 명령                 | 설명                            |
| -------------------- | ------------------------------- |
| `npm run dev`        | 개발 서버 실행                  |
| `npm run build`      | 프로덕션 빌드                   |
| `npm run preview`    | 빌드 결과 미리보기              |
| `npm run build:data` | 공공데이터 정규화 스크립트 실행 |
| `npm run lint`       | ESLint 검사 및 자동 수정        |
| `npm run format`     | Prettier 포맷 실행              |

## 현재 데이터 저장 방식

- 게시글/댓글/좋아요/북마크는 브라우저의 LocalStorage에 저장됩니다.
- 게시글 비밀번호는 평문이 아니라 SHA-256 해시로 저장되지만, 검증 로직 자체가 클라이언트(JS)에서 돌기 때문에 개발자 도구로 우회 가능한 **데모용 보호 장치**입니다. 실 서비스 전환 시 서버 사이드 인증으로 반드시 교체해야 합니다.
- 조회수 중복 증가 방지는 SessionStorage 기준이라 시크릿 창이나 다른 브라우저에서는 다시 카운트됩니다.
- 지도 데이터는 [public/data](public/data) 아래의 JSON 파일을 불러옵니다.
- 챗봇은 `src/services/recommendService.js`의 키워드 매칭 로직으로 응답하는 로컬 추천 모드입니다. 실제 LLM 연동은 되어 있지 않습니다.

## 테스트용 게시글 비밀번호

- 최초 실행 시 시드로 들어가는 게시글 7개(`post-001` ~ `post-007`)의 비밀번호는 모두 `1234`입니다.
- 직접 작성한 게시글은 작성 시 입력한 비밀번호로 수정/삭제하세요.

## 데이터 출처

부산 공공데이터는 한국관광공사 TourAPI 4.0 기반으로 정리되어 있으며, 자세한 내용은 [public/data/SOURCE.md](public/data/SOURCE.md)와 [public/data/SCHEMA.md](public/data/SCHEMA.md)를 참고하세요.

## 참고 사항

- 현재 프로젝트는 로컬 데모/프로토타입 형태로 구성되어 있으며, 실제 서비스 수준의 백엔드 연동(인증, DB, 실시간 댓글 서버 등)은 별도로 보강해야 합니다.
- 챗봇에 OpenAI 등 실제 LLM을 연동하려면 `recommendService.js`를 API 호출 방식으로 교체하면 됩니다.

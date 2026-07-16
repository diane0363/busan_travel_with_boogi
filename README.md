# 부산 여행 대시보드

부산 관광 정보를 한 곳에서 확인하고, 여행 게시판과 챗봇을 함께 사용할 수 있는 Vue 3 기반 대시보드입니다.

## 구현된 기능

- 부산 관광지/숙박/문화시설/쇼핑 정보를 메인 화면에서 확인
- 카테고리 필터와 검색을 통한 장소 탐색
- 게시판 CRUD(목록, 상세, 작성, 수정, 삭제)
- 게시글 조회수 증가
- 댓글 기능(브라우저 간 동기화는 BroadcastChannel/LocalStorage 기반)
- 챗봇 위젯(현재는 테스트 응답 모드)

## 기술 스택

- Vite + Vue 3
- Vue Router
- ES Modules 기반 구조
- LocalStorage 기반 간단한 데이터 저장

## 폴더 구조

```text
src/
  components/
    board/      # 게시판 UI 컴포넌트
    chat/       # 챗봇 UI
    common/     # 공통 헤더/푸터
    map/        # 지도/장소 리스트 UI
  views/        # 페이지 단위 뷰
  services/     # 외부 API/서비스 로직
  utils/        # 저장소 및 유틸 함수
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

- 게시글/댓글은 브라우저의 LocalStorage를 사용합니다.
- 지도 데이터는 [public/data](public/data) 아래의 JSON 파일을 불러옵니다.
- 챗봇은 현재 테스트 응답을 반환하는 임시 모드입니다.

## 데이터 출처

부산 공공데이터는 한국관광공사 TourAPI 4.0 기반으로 정리되어 있으며, 자세한 내용은 [public/data/SOURCE.md](public/data/SOURCE.md)와 [public/data/SCHEMA.md](public/data/SCHEMA.md)를 참고하세요.

## 참고 사항

- 현재 프로젝트는 로컬 데모/프로토타입 형태로 구성되어 있으며, 실제 서비스 수준의 백엔드 연동은 별도로 보강할 수 있습니다.
- OpenAI 연동을 추가하려면 서비스 레이어를 확장하면 됩니다.

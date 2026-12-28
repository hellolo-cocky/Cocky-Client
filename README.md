# Cocky Client

React, TypeScript, Vite로 만든 Cocky 웹 클라이언트입니다.

## 로컬 실행

```bash
npm install
npm run dev
```

Vite 개발 서버는 `/api` 요청을 Cocky API로 프록시합니다. DataGSM 로그인을 사용하려면 `.env.example`을 `.env.local`로 복사한 뒤 `VITE_DATAGSM_CLIENT_ID`를 입력하고, `VITE_DATAGSM_REDIRECT_URI`가 서버의 `DATAGSM_REDIRECT_URI` 및 DataGSM 앱 등록값과 일치하도록 설정합니다. Client Secret은 프론트엔드에 두지 않습니다.

## 한국어·일본어 전환

상단 메뉴와 로그인 화면의 `한국어 · 日本語` 토글로 바꿉니다. 고른 언어는 브라우저에 저장되고, 고른 적이 없으면 브라우저 언어가 일본어일 때만 일본어로 시작합니다.

화면 문구는 `t('문제 목록')`처럼 한국어를 그대로 적고, 일본어는 `src/lib/ja.ts`에 추가합니다. 사전에 없는 문구를 쓰면 타입 오류가 납니다. 문제 제목·본문과 AI 피드백은 서버가 `Accept-Language` 헤더를 보고 번역해 보내며, 아직 번역이 없으면 한국어로 옵니다. 주제 이름과 태그는 한국어 그대로입니다.

## API 연결

브라우저 API 주소는 `VITE_API_BASE_URL`로 설정합니다. 기본 운영 주소는 `https://cocky-api.https.gsmsv.site/api/v1`이며, 개발 환경은 Vite 프록시를 사용합니다.

문제 조회, DataGSM 로그인, 사용자 정보/익명 설정, 코드 실행 및 제출, 제출 기록/피드백, 기간별 피드백, 랭킹, 현재 회차/주제 조회를 연결했습니다. Cocky-Server에 게시판, 일정 저장, 사용자 회고 작성 API는 아직 없어 해당 기능은 화면에서만 동작합니다.

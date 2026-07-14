# 역사 인물 챗봇

실습과제 B — 조선·그리스·에도·당나라 인물과 대화하는 웹 챗봇입니다.

## 인물

- 방랑시인 김삿갓
- 디오게네스
- 마쓰오 바쇼
- 이백

## 로컬 실행

```bash
cp .env.example .env.local
# .env.local 에 OPENAI_API_KEY=... 설정
npm install
npm run dev
```

브라우저에서 http://localhost:3000 을 엽니다.

## 환경 변수

| 이름 | 설명 |
|------|------|
| `OPENAI_API_KEY` | OpenAI API 키 (서버 전용, 클라이언트에 노출되지 않음) |

`.env` / `.env.local` 은 Git에 커밋하지 마세요.

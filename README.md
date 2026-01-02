# Bride House App Server

> Bride House 애플리케이션을 위한 백엔드 API 서버임  
> Node.js 기반 RESTful 서버로 웨딩 관련 도메인 로직을 처리함

---

## 📌 프로젝트 개요

Bride House App Server는 Bride House 클라이언트 애플리케이션을 지원하는 백엔드 서버임.  
사용자, 이벤트, 초대 등 웨딩 관련 데이터를 관리하며 확장성과 배포를 고려한 구조로 설계됨.

---

## 🛠 기술 스택

| 구분 | 기술 |
|---|---|
| Runtime | Node.js |
| Framework | Express |
| 환경 변수 | dotenv |
| 보안 | Helmet, Custom Security Middleware |
| 배포 | Docker |
| 패키지 관리 | npm |

---

## 📂 프로젝트 구조

```
├── configs/ # 환경 설정 및 서버 설정
├── security/ # 보안 관련 설정 및 미들웨어
├── src/ # 주요 비즈니스 로직
│ ├── routes/ # API 라우팅
│ ├── controllers/ # 컨트롤러
│ └── services/ # 서비스 레이어
├── util/ # 공용 유틸리티 함수
├── Dockerfile # Docker 빌드 파일
├── package.json # 의존성 및 스크립트
├── package-lock.json # 의존성 고정 파일
└── server.js # 서버 엔트리 포인트
```
---

## 🚀 실행 방법

### 1. 필수 요구사항

- Node.js v14 이상 필요함
- npm 필요함
- Docker는 선택 사항임

---

### 2. 프로젝트 클론

> $ git clone https://github.com/rjxwjfl/Bride-House-app-server.git
> $ cd Bride-House-app-server

---

### 3. 의존성 설치

> $ npm install

---

### 4. 서버 실행

#### 개발 모드

> $ npm run dev

#### 일반 실행

> $ npm start

프로덕션 기본 실행 주소는 로컬로 한정하며 Git action 직전 수정하도록 함.

---

## 🔌 API 개요

| Method | Endpoint | 설명 |
|---|---|---|
| GET | /health | 서버 상태 확인함 |
| POST | /auth/login | 로그인 처리함 |
| POST | /users | 사용자 생성함 |
| GET | /events | 이벤트 목록 조회함 |
| POST | /invitations | 초대 생성함 |

실제 API 정의는 `src/routes` 디렉토리를 기준으로 함.

---

## 🔐 보안 정책

- HTTP 보안 헤더 적용됨
- CORS 정책 적용됨
- 환경 변수 기반으로 민감 정보 관리됨
- 보안 설정은 `security/` 디렉토리에서 관리됨

---

## 🐳 Docker 실행

> $ docker build -t bride-house-server .
> $ docker run -p 3000:3000 bride-house-server

---

## 🧪 테스트

테스트 스크립트가 존재할 경우 아래 명령어로 실행됨.

> $ npm test

---

## 🧩 배포

아래 환경에서 배포 가능함.

- Docker
- GCP
- AWS
- Azure
- Render
- Railway
- Heroku

---

## 🤝 기여 가이드

1. 저장소 Fork 필요함
2. 기능 브랜치 생성 필요함

feat/기능명
fix/버그명

3. 커밋 후 Pull Request 생성 필요함

---

## 📄 라이선스

본 프로젝트의 라이선스는 LICENSE 파일을 따름.

---

## 📬 문의

프로젝트 관련 문의는 GitHub Issue를 통해 진행됨.

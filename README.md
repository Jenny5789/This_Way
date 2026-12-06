# THIS WAY

> 어디서든, 믿을 수 있는 산책·러닝 코스를 찾아드립니다

현재 위치와 **날씨 · 재난문자 · 도로 인접 여부**를 함께 따져, 지금 걷고 달리기 좋은 코스를 추천하는 웹 서비스입니다.
기획, 디자인, 프론트엔드, 백엔드, DB 설계까지 **1인 개발**한 프로젝트입니다.

![THIS WAY 홈 화면](docs/images/home.png)

---

## 프로젝트 개요

### 배경
낯선 지역에서 산책로나 러닝 코스를 찾을 때 이런 문제가 있었습니다.

- 도로 바로 옆으로 난 위험한 경로를 모르고 가게 됩니다.
- 공원 개방시간이 잘 알려지지 않아 도착해서야 이용할 수 없다는 걸 알게 됩니다.
- 블로그, 지도, 리뷰에 정보가 흩어져 있고 실제 현장과 다른 경우가 많습니다.

THIS WAY는 방문 전에 필요한 정보(위치, 거리, 안전도, 개방시간, 날씨)를 한 화면에서 확인하게 하는 것을 목표로 합니다.

### 타겟 사용자
| 유형 | 필요한 것 |
|---|---|
| 사전 계획형 여행자 | 흩어진 정보를 직접 모으지 않고 코스와 운영 시간을 한곳에서 확인 |
| 정보 기반 계획형 사용자 | 온라인 정보와 실제 현장이 일치하는, 검증된 코스 정보 |
| 안전 중시형 운동가 | 도로와 분리되고 검증된 안전 코스 |

### 사용 기술
| 구분 | 기술 |
|---|---|
| 프론트엔드 | React 19, Vite, Tailwind CSS 4, React Router |
| 백엔드 | FastAPI, SQLAlchemy, SQLite, JWT(python-jose), passlib(bcrypt) |
| 외부 API | Kakao Maps JavaScript SDK, OpenWeather, 재난안전데이터(재난문자) |

---

## 주요 기능

| 기능 | 설명 | 상태 |
|---|---|---|
| 주변 코스 추천 | 현재 위치(GPS) 기준 반경 안의 코스를 점수순으로 추천 | 구현 |
| 안전도 · 날씨 · 재난 반영 | 도로 인접, 검증 여부, 현재 날씨, 지역 재난문자를 점수에 반영 | 구현 |
| 지도 | 카카오맵에 내 위치와 추천 코스 표시, 위치 권한이 없으면 기본 위치(용산구) 사용 | 구현 |
| 날씨 현황 | 기온, 체감온도, 바람, 습도와 산책·러닝 적합도 한 줄 판정 | 구현 |
| 검색 · 예시 칩 | "조용한 코스", "가볍게 걷기" 같은 문장을 난이도 · 코스 유형 조건으로 바꿔 정렬 | 구현 (키워드 규칙 기반) |
| 오늘의 추천 문구 | 날씨와 1순위 코스를 반영한 추천 문장, "다른 추천 받기" | 구현 (템플릿 기반) |
| 회원가입 · 로그인 | JWT 인증, 새로고침 후에도 로그인 유지 | 구현 |
| 찜 · 발도장 · 평점 | 코스 찜, 방문 기록과 별점 | 화면만 구현 (서버 저장 전, 새로고침하면 초기화) |
| LLM 기반 추천 설명 | 후보 코스를 근거로 자연어 추천 생성 | 예정 |
| 코스 직접 그리기 | 지도에 경로를 그려 거리 · 시간 확인 | 예정 |

> 현재 "AI 추천"은 점수 기반 규칙으로 동작합니다. 추천 문구와 자유 입력 검색은 LLM 연동 전의 임시 구현입니다.

---

## 서비스 구조

```mermaid
flowchart LR
    U[사용자 브라우저<br/>React + Vite] -->|/courses/recommend, /login ...| B[FastAPI]
    B --> D[(SQLite<br/>users, courses)]
    B --> W[OpenWeather<br/>현재 날씨]
    B --> S[재난안전데이터<br/>재난문자]
    U --> K[Kakao Maps SDK]
    U --> W
```

### 처리 흐름: 코스 추천

```mermaid
sequenceDiagram
    participant U as 브라우저
    participant A as FastAPI
    participant DB as SQLite
    participant W as OpenWeather
    participant S as 재난안전데이터

    U->>U: 위치 권한 요청 (거부 시 기본 위치)
    U->>A: GET /courses/recommend?lat&lng&radius_km&preferred_difficulty
    A->>DB: 전체 코스 조회
    A->>W: 현재 날씨
    A->>S: 최근 7일 재난문자
    A->>A: 반경 필터 + 코스별 점수 계산
    A-->>U: 날씨 요약 + 점수순 코스 목록
    U->>U: 카드, 지도, 날씨 줄, 추천 문구 표시
```

### 추천 점수

코스마다 아래 값을 더해 총점을 만들고 높은 순으로 정렬합니다. (`backend/recommendation.py`, `backend/weather.py`)

| 요소 | 계산 |
|---|---|
| 안전도 (0~10) | 기본 5점, 도로 인접 −2 / 비인접 +1, 검증된 코스 +3 |
| 거리 | `max(0, 10 − 내 위치까지 거리(km))` (하버사인 거리) |
| 날씨 감점 | 비·눈·뇌우 −4, 체감 33℃ 이상 −3 (30℃ 이상 −1), 체감 −10℃ 이하 −3, 풍속 10m/s 이상 −2 |
| 재난 감점 | 코스 지역에 관련 재난문자(호우, 폭염, 강풍 등)가 있으면 −4 |
| 난이도 가점 | 선호 난이도와 같으면 +2 |

---

## API

| 메서드 | 경로 | 설명 |
|---|---|---|
| GET | `/courses/recommend` | 위치 기준 추천 코스와 현재 날씨 |
| GET | `/courses` | 코스 목록 (`region`으로 필터) |
| GET | `/courses/{id}` | 코스 상세 |
| POST | `/courses` | 코스 등록 |
| GET | `/disaster-alerts` | 산책·러닝과 관련된 재난문자 |
| POST | `/signup` | 회원가입 |
| POST | `/login` | 로그인 (JWT 발급) |
| GET | `/me` | 내 정보 |
| POST | `/change-password` | 비밀번호 변경 |

서버를 켠 뒤 `http://127.0.0.1:8000/docs`에서 직접 호출해 볼 수 있습니다.

---

## 설치 및 실행

### 1. 백엔드

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # macOS/Linux: source venv/bin/activate
pip install fastapi uvicorn sqlalchemy "python-jose[cryptography]" "passlib[bcrypt]" requests python-dotenv
```

`backend/.env`를 만들고 키를 채웁니다.

```
SECRET_KEY=임의의_긴_문자열
WEATHER_API_KEY=OpenWeather 키
SAFETY_API_KEY=재난안전데이터 키
```

```bash
python seed_courses.py          # 서울 코스 20개 등록 (여러 번 실행해도 중복 없음)
uvicorn main:app --reload       # http://127.0.0.1:8000
```

### 2. 프론트엔드

`frontend/.env`를 만듭니다.

```
VITE_WEATHER_API_KEY=OpenWeather 키
# VITE_API_BASE_URL=http://127.0.0.1:8000   (기본값, 바꿀 때만)
```

```bash
cd frontend
npm install
npm run dev                     # http://localhost:5173
```

### 3. 카카오 지도

카카오 개발자 콘솔에서 앱을 만들고 **Web 플랫폼에 `http://localhost:5173`을 등록**해야 지도가 표시됩니다.
등록되지 않은 주소(`127.0.0.1`, 다른 포트)에서는 지도가 열리지 않습니다. 앱 키는 `frontend/index.html`의 SDK 주소에 넣습니다.

> 백엔드 CORS는 `http://localhost:5173`만 허용하므로 프론트는 5173 포트로 실행해야 합니다.

---

## 디렉터리 구성

```
thisway/
├── backend/
│   ├── main.py              # FastAPI 앱, 라우트
│   ├── recommendation.py    # 거리 · 안전도 · 재난 · 난이도 점수
│   ├── weather.py           # OpenWeather 호출, 날씨 감점
│   ├── disaster.py          # 재난문자 조회 · 필터
│   ├── auth.py              # JWT, 비밀번호 해시
│   ├── models.py, schemas.py, database.py
│   ├── seed_courses.py      # 서울 코스 시드 데이터
│   └── test_*.py            # 거리 · 날씨 · API 테스트
├── frontend/
│   ├── public/images/       # 코스 사진
│   └── src/
│       ├── pages/           # Home, Footprint, MyPage, Login, Signup
│       ├── components/      # Header, CourseCard, home/(지도, 날씨 줄, AI 배너)
│       ├── services/        # API 호출 (코스, 로그인, 날씨)
│       ├── utils/homeData.js  # 응답 → 화면 데이터 변환
│       └── data/            # 예시 데이터 (서버 연결 실패 시 사용)
└── docs/images/             # README 이미지
```

---

## 한계와 다음 계획

- 코스 데이터의 좌표 · 거리 · 개방시간은 지도로 잡은 대략적인 값이며, `is_verified`(현장 검증)는 직접 확인한 코스만 켭니다.
- 응답의 `distance_km`가 코스 길이가 아니라 "내 위치까지 거리"여서, 코스 길이와 예상 소요시간은 별도 필드가 필요합니다.
- 찜 · 발도장 · 평점을 서버에 저장하는 API
- 로컬 LLM 또는 외부 LLM으로 후보 코스를 설명하는 추천 API
- 코스 카테고리 · 사진 · 주소 필드와 코스 직접 그리기

---

## 개발자

| | |
|---|---|
| 이름 | 최이재 |
| 역할 | 기획 · 디자인 · 프론트엔드 · 백엔드 · DB (1인) |
| GitHub | [@Jenny5789](https://github.com/Jenny5789) |
| 이메일 | jjjbt0061@gmail.com |

## 라이선스

[MIT License](./LICENSE)

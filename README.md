# Todo Backend API

할일 관리 애플리케이션을 위한 Node.js 백엔드 API입니다. MongoDB와 Mongoose를 사용하여 할일 데이터를 저장하고 관리합니다.

## 🚀 시작하기

### 사전 요구사항

- Node.js (v14 이상)
- npm 또는 yarn
- MongoDB (로컬 설치 또는 MongoDB Atlas)

### 설치 및 실행

1. 의존성 설치:
```bash
npm install
```

2. 환경 변수 설정:
```bash
cp env.example .env
```

3. MongoDB 연결 설정:
`.env` 파일에서 `MONGODB_URI`를 설정하세요:
```env
MONGODB_URI=mongodb://localhost:27017/todo-backend
# 또는 MongoDB Atlas 사용 시:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/todo-backend
```

4. 개발 서버 실행:
```bash
npm run dev
```

5. 프로덕션 서버 실행:
```bash
npm start
```

## 📡 API 엔드포인트

### 기본 엔드포인트

- `GET /` - API 상태 확인
- `GET /api/health` - 서버 헬스 체크

### Todo API 엔드포인트

#### 기본 CRUD 작업
- `GET /api/todos` - 모든 할일 조회 (필터링, 정렬, 페이지네이션 지원)
- `GET /api/todos/:id` - 특정 할일 조회
- `POST /api/todos` - 새 할일 생성
- `PUT /api/todos/:id` - 할일 수정
- `DELETE /api/todos/:id` - 할일 삭제
- `PATCH /api/todos/:id/toggle` - 할일 완료/미완료 토글

#### 필터링 및 검색
- `GET /api/todos/filter/completed` - 완료된 할일 조회
- `GET /api/todos/filter/incomplete` - 미완료 할일 조회
- `GET /api/todos/priority/:priority` - 우선순위별 조회 (low, medium, high)
- `GET /api/todos/category/:category` - 카테고리별 조회
- `GET /api/todos/filter/due-soon` - 마감 임박 할일 조회 (3일 이내)
- `GET /api/todos/filter/overdue` - 마감 지연 할일 조회
- `GET /api/todos/search/:query` - 텍스트 검색
- `GET /api/todos/stats/overview` - 통계 정보 조회

## 📊 데이터 스키마

### Todo 모델

```javascript
{
  title: String,           // 할일 제목 (필수, 최대 200자)
  description: String,     // 할일 설명 (선택, 최대 1000자)
  completed: Boolean,      // 완료 상태 (기본값: false)
  priority: String,        // 우선순위 (low, medium, high, 기본값: medium)
  category: String,        // 카테고리 (선택, 최대 50자)
  dueDate: Date,          // 마감일 (선택)
  tags: [String],         // 태그 배열 (선택, 각 태그 최대 20자)
  createdAt: Date,        // 생성일 (자동 생성)
  updatedAt: Date         // 수정일 (자동 업데이트)
}
```

### 가상 필드
- `daysUntilDue` - 마감일까지 남은 일수
- `isDueSoon` - 마감 임박 여부 (3일 이내)
- `isOverdue` - 마감 지연 여부

## 🔍 API 사용 예시

### 할일 생성
```bash
curl -X POST http://localhost:5002/api/todos \
  -H "Content-Type: application/json" \
  -d '{
    "title": "프로젝트 완료하기",
    "description": "Todo 앱 백엔드 개발 완료",
    "priority": "high",
    "category": "개발",
    "dueDate": "2024-01-15",
    "tags": ["프로젝트", "백엔드"]
  }'
```

### 할일 조회 (필터링)
```bash
# 완료되지 않은 할일만 조회
curl "http://localhost:5002/api/todos?completed=false"

# 높은 우선순위 할일만 조회
curl "http://localhost:5002/api/todos?priority=high"

# 텍스트 검색
curl "http://localhost:5002/api/todos?search=프로젝트"

# 페이지네이션
curl "http://localhost:5002/api/todos?page=1&limit=5"
```

### 할일 완료 토글
```bash
curl -X PATCH http://localhost:5002/api/todos/TODO_ID/toggle
```

## 🛠️ 사용된 기술

- **Express.js** - 웹 프레임워크
- **MongoDB** - NoSQL 데이터베이스
- **Mongoose** - MongoDB ODM
- **CORS** - Cross-Origin Resource Sharing
- **dotenv** - 환경 변수 관리
- **nodemon** - 개발 시 자동 재시작

## 📁 프로젝트 구조

```
todo-backend/
├── models/
│   └── Todo.js          # Todo 데이터 모델
├── routes/
│   └── todos.js         # Todo API 라우트
├── index.js             # 메인 서버 파일
├── app.js               # Express 앱 설정
├── package.json         # 프로젝트 설정 및 의존성
├── env.example          # 환경 변수 예시
└── README.md            # 프로젝트 문서
```

## 🔧 환경 변수

프로젝트 루트에 `.env` 파일을 생성하고 다음 변수들을 설정하세요:

```env
PORT=5002
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/todo-backend
```

## 📝 스크립트

- `npm start` - 프로덕션 서버 실행
- `npm run dev` - 개발 서버 실행 (nodemon 사용)
- `npm test` - 테스트 실행

## 🤝 기여하기

1. 이 저장소를 포크하세요
2. 새로운 기능 브랜치를 생성하세요 (`git checkout -b feature/amazing-feature`)
3. 변경사항을 커밋하세요 (`git commit -m 'Add some amazing feature'`)
4. 브랜치에 푸시하세요 (`git push origin feature/amazing-feature`)
5. Pull Request를 생성하세요

## 📄 라이선스

이 프로젝트는 ISC 라이선스 하에 있습니다.

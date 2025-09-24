const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// 환경 변수 로드 (로컬 개발용)
if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
}

// 라우트 import
const todoRoutes = require('./routes/todos');

const app = express();
const PORT = process.env.PORT || 5002; // 포트 5002로 변경

// CORS 설정 - 프론트엔드에서 API 호출 허용
const allowedOrigins = [
  'http://localhost:3000',    // React 개발 서버
  'http://localhost:3001',    // 다른 React 포트
  'http://localhost:5173',    // Vite 개발 서버
  'http://localhost:8080',    // Vue.js 개발 서버
  'http://127.0.0.1:5500',    // Live Server (VS Code)
  'http://localhost:5500',    // Live Server 대체 포트
  'http://127.0.0.1:3000',    // 127.0.0.1 버전
  'http://127.0.0.1:5173',    // Vite 127.0.0.1
  'http://127.0.0.1:8080',    // Vue.js 127.0.0.1
  'https://vibe-todo-frontend-indol.vercel.app'  // Vercel 배포 프론트엔드
];

// 환경 변수에서 추가 origin 허용
if (process.env.ALLOWED_ORIGINS) {
  const additionalOrigins = process.env.ALLOWED_ORIGINS.split(',');
  allowedOrigins.push(...additionalOrigins);
}

const corsOptions = {
  origin: function (origin, callback) {
    // 개발 환경에서는 모든 origin 허용
    if (process.env.NODE_ENV === 'development') {
      callback(null, true);
    } else {
      // 프로덕션 환경에서는 허용된 origin만 허용
      if (!origin || allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        console.log(`🚫 CORS 차단된 origin: ${origin}`);
        callback(new Error('CORS 정책에 의해 차단되었습니다.'));
      }
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Origin',
    'X-Requested-With',
    'Content-Type',
    'Accept',
    'Authorization',
    'Cache-Control'
  ],
  credentials: true,  // 쿠키 및 인증 정보 허용
  optionsSuccessStatus: 200 // 일부 레거시 브라우저 지원
};

// 미들웨어 설정
app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' })); // JSON 크기 제한 증가
app.use(express.urlencoded({ extended: true, limit: '10mb' })); // URL 인코딩 크기 제한 증가

// MongoDB 연결 설정
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/todo-backend';

// MongoDB 연결 함수
const connectDB = async () => {
  try {
    console.log('🔗 MongoDB 연결 시도 중...');
    console.log('📍 연결 URI:', MONGODB_URI.replace(/\/\/.*@/, '//***:***@')); // 비밀번호 숨김
    console.log('🌍 환경:', process.env.NODE_ENV || 'development');
    
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB 연결 성공!');
  } catch (error) {
    console.error('❌ MongoDB 연결 실패:', error.message);
    console.log('💡 MongoDB가 설치되어 있지 않거나 실행되지 않았습니다.');
    console.log('💡 MongoDB를 설치하고 실행하거나, MongoDB Atlas를 사용하세요.');
    console.log('⚠️  서버는 MongoDB 없이 계속 실행됩니다.');
  }
};

// 기본 라우트
app.get('/', (req, res) => {
  res.json({
    message: 'Todo Backend API가 정상적으로 실행 중입니다!',
    version: '1.0.0',
    port: PORT,
    database: 'MongoDB',
    timestamp: new Date().toISOString()
  });
});

// API 라우트
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    uptime: process.uptime(),
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    timestamp: new Date().toISOString()
  });
});

// Todo API 라우트
app.use('/api/todos', todoRoutes);

// 404 핸들러
app.use('*', (req, res) => {
  res.status(404).json({
    error: '요청한 엔드포인트를 찾을 수 없습니다.',
    path: req.originalUrl
  });
});

// 에러 핸들러
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: '서버 내부 오류가 발생했습니다.',
    message: process.env.NODE_ENV === 'development' ? err.message : '서버 오류'
  });
});

// 서버 시작 함수
const startServer = async () => {
  try {
    await connectDB();
    
    app.listen(PORT, () => {
      console.log(`🚀 서버가 포트 ${PORT}에서 실행 중입니다.`);
      console.log(`📱 API 엔드포인트: http://localhost:${PORT}`);
      console.log(`🔍 헬스 체크: http://localhost:${PORT}/api/health`);
      console.log(`🗄️  데이터베이스: MongoDB`);
      console.log(`🌐 CORS 허용된 Origin들:`);
      allowedOrigins.forEach(origin => {
        console.log(`   - ${origin}`);
      });
      console.log(`💡 프론트엔드에서 API 호출 시 위 주소들을 사용하세요.`);
    });
  } catch (error) {
    console.error('❌ 서버 시작 실패:', error.message);
    process.exit(1);
  }
};

// 서버 시작
startServer();

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 서버를 종료합니다...');
  await mongoose.connection.close();
  console.log('✅ MongoDB 연결이 종료되었습니다.');
  process.exit(0);
});

module.exports = app;

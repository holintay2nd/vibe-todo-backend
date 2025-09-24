const mongoose = require('mongoose');

// Todo 스키마 정의
const todoSchema = new mongoose.Schema({
  // 할일 제목 (필수)
  title: {
    type: String,
    required: [true, '할일 제목은 필수입니다.'],
    trim: true,
    maxlength: [200, '제목은 200자를 초과할 수 없습니다.']
  },
  
  // 할일 설명 (선택사항)
  description: {
    type: String,
    trim: true,
    maxlength: [1000, '설명은 1000자를 초과할 수 없습니다.']
  },
  
  // 완료 상태 (기본값: false)
  completed: {
    type: Boolean,
    default: false
  },
  
  // 우선순위 (낮음, 보통, 높음)
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  
  // 카테고리 (선택사항)
  category: {
    type: String,
    trim: true,
    maxlength: [50, '카테고리는 50자를 초과할 수 없습니다.']
  },
  
  // 마감일 (선택사항)
  dueDate: {
    type: Date,
    validate: {
      validator: function(value) {
        // 마감일이 현재 날짜보다 미래여야 함
        return !value || value > new Date();
      },
      message: '마감일은 현재 날짜보다 미래여야 합니다.'
    }
  },
  
  // 태그 배열 (선택사항)
  tags: [{
    type: String,
    trim: true,
    maxlength: [20, '태그는 20자를 초과할 수 없습니다.']
  }],
  
  // 생성일 (자동 생성)
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  // 수정일 (자동 업데이트)
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  // 옵션 설정
  timestamps: true, // createdAt, updatedAt 자동 관리
  versionKey: false // __v 필드 제거
});

// updatedAt 필드를 수정할 때마다 자동으로 업데이트
todoSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// 인덱스 설정 (검색 성능 향상)
todoSchema.index({ title: 'text', description: 'text' }); // 텍스트 검색용
todoSchema.index({ completed: 1 }); // 완료 상태별 조회용
todoSchema.index({ priority: 1 }); // 우선순위별 조회용
todoSchema.index({ category: 1 }); // 카테고리별 조회용
todoSchema.index({ dueDate: 1 }); // 마감일별 조회용
todoSchema.index({ createdAt: -1 }); // 최신순 조회용

// 가상 필드: 마감일까지 남은 일수
todoSchema.virtual('daysUntilDue').get(function() {
  if (!this.dueDate) return null;
  const now = new Date();
  const diffTime = this.dueDate - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
});

// 가상 필드: 마감 임박 여부 (3일 이내)
todoSchema.virtual('isDueSoon').get(function() {
  if (!this.dueDate) return false;
  const daysUntilDue = this.daysUntilDue;
  return daysUntilDue <= 3 && daysUntilDue >= 0;
});

// 가상 필드: 마감 지연 여부
todoSchema.virtual('isOverdue').get(function() {
  if (!this.dueDate) return false;
  return this.daysUntilDue < 0;
});

// JSON 변환 시 가상 필드 포함
todoSchema.set('toJSON', { virtuals: true });

// 인스턴스 메서드: 할일 완료 처리
todoSchema.methods.markAsCompleted = function() {
  this.completed = true;
  this.updatedAt = new Date();
  return this.save();
};

// 인스턴스 메서드: 할일 미완료 처리
todoSchema.methods.markAsIncomplete = function() {
  this.completed = false;
  this.updatedAt = new Date();
  return this.save();
};

// 정적 메서드: 완료된 할일 조회
todoSchema.statics.findCompleted = function() {
  return this.find({ completed: true }).sort({ updatedAt: -1 });
};

// 정적 메서드: 미완료 할일 조회
todoSchema.statics.findIncomplete = function() {
  return this.find({ completed: false }).sort({ dueDate: 1, priority: -1 });
};

// 정적 메서드: 우선순위별 조회
todoSchema.statics.findByPriority = function(priority) {
  return this.find({ priority: priority }).sort({ createdAt: -1 });
};

// 정적 메서드: 카테고리별 조회
todoSchema.statics.findByCategory = function(category) {
  return this.find({ category: category }).sort({ createdAt: -1 });
};

// 정적 메서드: 마감 임박 할일 조회
todoSchema.statics.findDueSoon = function() {
  const threeDaysFromNow = new Date();
  threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
  
  return this.find({
    completed: false,
    dueDate: { $lte: threeDaysFromNow, $gte: new Date() }
  }).sort({ dueDate: 1 });
};

// 정적 메서드: 마감 지연 할일 조회
todoSchema.statics.findOverdue = function() {
  return this.find({
    completed: false,
    dueDate: { $lt: new Date() }
  }).sort({ dueDate: 1 });
};

// 정적 메서드: 텍스트 검색
todoSchema.statics.search = function(query) {
  return this.find({
    $text: { $search: query }
  }, {
    score: { $meta: 'textScore' }
  }).sort({
    score: { $meta: 'textScore' }
  });
};

// Todo 모델 생성 및 내보내기
const Todo = mongoose.model('Todo', todoSchema);

module.exports = Todo;

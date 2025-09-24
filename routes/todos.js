const express = require('express');
const router = express.Router();
const Todo = require('../models/Todo');

// 모든 할일 조회 (GET /api/todos)
router.get('/', async (req, res) => {
  try {
    const { 
      completed, 
      priority, 
      category, 
      search, 
      sort = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 10
    } = req.query;

    // 필터 객체 생성
    const filter = {};
    
    if (completed !== undefined) {
      filter.completed = completed === 'true';
    }
    
    if (priority) {
      filter.priority = priority;
    }
    
    if (category) {
      filter.category = category;
    }
    
    if (search) {
      filter.$text = { $search: search };
    }

    // 정렬 옵션
    const sortOption = {};
    sortOption[sort] = order === 'desc' ? -1 : 1;

    // 페이지네이션
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // 할일 조회
    const todos = await Todo.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(parseInt(limit));

    // 전체 개수 조회
    const total = await Todo.countDocuments(filter);

    res.json({
      success: true,
      data: todos,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('할일 조회 오류:', error);
    res.status(500).json({
      success: false,
      message: '할일을 조회하는 중 오류가 발생했습니다.',
      error: error.message
    });
  }
});

// 특정 할일 조회 (GET /api/todos/:id)
router.get('/:id', async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);
    
    if (!todo) {
      return res.status(404).json({
        success: false,
        message: '해당 할일을 찾을 수 없습니다.'
      });
    }

    res.json({
      success: true,
      data: todo
    });
  } catch (error) {
    console.error('할일 조회 오류:', error);
    res.status(500).json({
      success: false,
      message: '할일을 조회하는 중 오류가 발생했습니다.',
      error: error.message
    });
  }
});

// 새 할일 생성 (POST /api/todos)
router.post('/', async (req, res) => {
  try {
    const { title, description, priority, category, dueDate, tags } = req.body;

    // 필수 필드 검증
    if (!title || title.trim() === '') {
      return res.status(400).json({
        success: false,
        message: '할일 제목은 필수입니다.'
      });
    }

    // 새 할일 생성
    const todo = new Todo({
      title: title.trim(),
      description: description ? description.trim() : '',
      priority: priority || 'medium',
      category: category ? category.trim() : '',
      dueDate: dueDate ? new Date(dueDate) : null,
      tags: tags || []
    });

    const savedTodo = await todo.save();

    res.status(201).json({
      success: true,
      message: '할일이 성공적으로 생성되었습니다.',
      data: savedTodo
    });
  } catch (error) {
    console.error('할일 생성 오류:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: '입력 데이터가 올바르지 않습니다.',
        errors: Object.values(error.errors).map(err => err.message)
      });
    }

    res.status(500).json({
      success: false,
      message: '할일을 생성하는 중 오류가 발생했습니다.',
      error: error.message
    });
  }
});

// 할일 수정 (PUT /api/todos/:id)
router.put('/:id', async (req, res) => {
  try {
    const { title, description, completed, priority, category, dueDate, tags } = req.body;

    const updateData = {};
    
    if (title !== undefined) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description.trim();
    if (completed !== undefined) updateData.completed = completed;
    if (priority !== undefined) updateData.priority = priority;
    if (category !== undefined) updateData.category = category.trim();
    if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null;
    if (tags !== undefined) updateData.tags = tags;

    const todo = await Todo.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!todo) {
      return res.status(404).json({
        success: false,
        message: '해당 할일을 찾을 수 없습니다.'
      });
    }

    res.json({
      success: true,
      message: '할일이 성공적으로 수정되었습니다.',
      data: todo
    });
  } catch (error) {
    console.error('할일 수정 오류:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: '입력 데이터가 올바르지 않습니다.',
        errors: Object.values(error.errors).map(err => err.message)
      });
    }

    res.status(500).json({
      success: false,
      message: '할일을 수정하는 중 오류가 발생했습니다.',
      error: error.message
    });
  }
});

// 할일 완료/미완료 토글 (PATCH /api/todos/:id/toggle)
router.patch('/:id/toggle', async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);
    
    if (!todo) {
      return res.status(404).json({
        success: false,
        message: '해당 할일을 찾을 수 없습니다.'
      });
    }

    // 완료 상태 토글
    todo.completed = !todo.completed;
    await todo.save();

    res.json({
      success: true,
      message: `할일이 ${todo.completed ? '완료' : '미완료'}로 변경되었습니다.`,
      data: todo
    });
  } catch (error) {
    console.error('할일 상태 변경 오류:', error);
    res.status(500).json({
      success: false,
      message: '할일 상태를 변경하는 중 오류가 발생했습니다.',
      error: error.message
    });
  }
});

// 할일 삭제 (DELETE /api/todos/:id)
router.delete('/:id', async (req, res) => {
  try {
    const todo = await Todo.findByIdAndDelete(req.params.id);
    
    if (!todo) {
      return res.status(404).json({
        success: false,
        message: '해당 할일을 찾을 수 없습니다.'
      });
    }

    res.json({
      success: true,
      message: '할일이 성공적으로 삭제되었습니다.',
      data: todo
    });
  } catch (error) {
    console.error('할일 삭제 오류:', error);
    res.status(500).json({
      success: false,
      message: '할일을 삭제하는 중 오류가 발생했습니다.',
      error: error.message
    });
  }
});

// 완료된 할일 조회 (GET /api/todos/completed)
router.get('/filter/completed', async (req, res) => {
  try {
    const todos = await Todo.findCompleted();
    res.json({
      success: true,
      data: todos
    });
  } catch (error) {
    console.error('완료된 할일 조회 오류:', error);
    res.status(500).json({
      success: false,
      message: '완료된 할일을 조회하는 중 오류가 발생했습니다.',
      error: error.message
    });
  }
});

// 미완료 할일 조회 (GET /api/todos/incomplete)
router.get('/filter/incomplete', async (req, res) => {
  try {
    const todos = await Todo.findIncomplete();
    res.json({
      success: true,
      data: todos
    });
  } catch (error) {
    console.error('미완료 할일 조회 오류:', error);
    res.status(500).json({
      success: false,
      message: '미완료 할일을 조회하는 중 오류가 발생했습니다.',
      error: error.message
    });
  }
});

// 우선순위별 할일 조회 (GET /api/todos/priority/:priority)
router.get('/priority/:priority', async (req, res) => {
  try {
    const { priority } = req.params;
    
    if (!['low', 'medium', 'high'].includes(priority)) {
      return res.status(400).json({
        success: false,
        message: '유효하지 않은 우선순위입니다. (low, medium, high 중 하나를 선택하세요)'
      });
    }

    const todos = await Todo.findByPriority(priority);
    res.json({
      success: true,
      data: todos
    });
  } catch (error) {
    console.error('우선순위별 할일 조회 오류:', error);
    res.status(500).json({
      success: false,
      message: '우선순위별 할일을 조회하는 중 오류가 발생했습니다.',
      error: error.message
    });
  }
});

// 카테고리별 할일 조회 (GET /api/todos/category/:category)
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const todos = await Todo.findByCategory(category);
    res.json({
      success: true,
      data: todos
    });
  } catch (error) {
    console.error('카테고리별 할일 조회 오류:', error);
    res.status(500).json({
      success: false,
      message: '카테고리별 할일을 조회하는 중 오류가 발생했습니다.',
      error: error.message
    });
  }
});

// 마감 임박 할일 조회 (GET /api/todos/due-soon)
router.get('/filter/due-soon', async (req, res) => {
  try {
    const todos = await Todo.findDueSoon();
    res.json({
      success: true,
      data: todos
    });
  } catch (error) {
    console.error('마감 임박 할일 조회 오류:', error);
    res.status(500).json({
      success: false,
      message: '마감 임박 할일을 조회하는 중 오류가 발생했습니다.',
      error: error.message
    });
  }
});

// 마감 지연 할일 조회 (GET /api/todos/overdue)
router.get('/filter/overdue', async (req, res) => {
  try {
    const todos = await Todo.findOverdue();
    res.json({
      success: true,
      data: todos
    });
  } catch (error) {
    console.error('마감 지연 할일 조회 오류:', error);
    res.status(500).json({
      success: false,
      message: '마감 지연 할일을 조회하는 중 오류가 발생했습니다.',
      error: error.message
    });
  }
});

// 텍스트 검색 (GET /api/todos/search/:query)
router.get('/search/:query', async (req, res) => {
  try {
    const { query } = req.params;
    const todos = await Todo.search(query);
    res.json({
      success: true,
      data: todos
    });
  } catch (error) {
    console.error('할일 검색 오류:', error);
    res.status(500).json({
      success: false,
      message: '할일을 검색하는 중 오류가 발생했습니다.',
      error: error.message
    });
  }
});

// 통계 정보 조회 (GET /api/todos/stats)
router.get('/stats/overview', async (req, res) => {
  try {
    const total = await Todo.countDocuments();
    const completed = await Todo.countDocuments({ completed: true });
    const incomplete = await Todo.countDocuments({ completed: false });
    const highPriority = await Todo.countDocuments({ priority: 'high', completed: false });
    const dueSoon = await Todo.findDueSoon();
    const overdue = await Todo.findOverdue();

    res.json({
      success: true,
      data: {
        total,
        completed,
        incomplete,
        highPriority,
        dueSoon: dueSoon.length,
        overdue: overdue.length,
        completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
      }
    });
  } catch (error) {
    console.error('통계 조회 오류:', error);
    res.status(500).json({
      success: false,
      message: '통계 정보를 조회하는 중 오류가 발생했습니다.',
      error: error.message
    });
  }
});

module.exports = router;

const mongoose = require('mongoose');
const Task = require('../models/Task');

const pick = (body = {}) => {
  const allowed = ['title', 'description', 'isCompleted', 'dueDate'];
  return Object.fromEntries(
    Object.entries(body).filter(([key]) => allowed.includes(key))
  );
};

const checkId = (id, res) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ success: false, message: 'Invalid task ID format' });
    return false;
  }
  return true;
};

const notFound = (res) =>
  res.status(404).json({ success: false, message: 'Task not found' });

// POST /api/tasks
exports.createTask = async (req, res, next) => {
  try {
    // The owner comes from the verified token, never from the request body
    const task = await Task.create({ ...pick(req.body), userId: req.user.userId });
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
};

// GET /api/tasks?completed=true|false
exports.getTasks = async (req, res, next) => {
  try {
    const filter = { userId: req.user.userId };
    if (req.query.completed !== undefined) {
      if (!['true', 'false'].includes(req.query.completed)) {
        return res
          .status(400)
          .json({ success: false, message: "completed must be 'true' or 'false'" });
      }
      filter.isCompleted = req.query.completed === 'true';
    }
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.status(200).json(tasks);
  } catch (err) {
    next(err);
  }
};

// GET /api/tasks/:id
exports.getTask = async (req, res, next) => {
  try {
    if (!checkId(req.params.id, res)) return;
    const task = await Task.findOne({ _id: req.params.id, userId: req.user.userId });
    if (!task) return notFound(res);
    res.status(200).json(task);
  } catch (err) {
    next(err);
  }
};

// PUT or PATCH /api/tasks/:id
exports.updateTask = async (req, res, next) => {
  try {
    if (!checkId(req.params.id, res)) return;
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      pick(req.body),
      { returnDocument: 'after', runValidators: true }
    );
    if (!task) return notFound(res);
    res.status(200).json(task);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/tasks/:id
exports.deleteTask = async (req, res, next) => {
  try {
    if (!checkId(req.params.id, res)) return;
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user.userId });
    if (!task) return notFound(res);
    res.status(200).json({ success: true, message: 'Task deleted successfully' });
  } catch (err) {
    next(err);
  }
};


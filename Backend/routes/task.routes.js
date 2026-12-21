const express = require('express');
const router = express.Router();
const Task = require('../model/task.model');
const { protect } = require('../middleware/auth');


router.use(protect);

const PRIORITIES = ['low', 'medium', 'high'];

// Validate/normalise priority + dueDate; returns { error } or { values }
const validateTaskFields = ({ priority, dueDate }) => {
  const values = {};
  if (priority !== undefined) {
    if (!PRIORITIES.includes(priority)) {
      return { error: 'Priority must be low, medium or high' };
    }
    values.priority = priority;
  }
  if (dueDate !== undefined) {
    if (dueDate === null || dueDate === '') {
      values.dueDate = null;
    } else {
      const parsed = new Date(dueDate);
      if (Number.isNaN(parsed.getTime())) {
        return { error: 'Due date is not a valid date' };
      }
      values.dueDate = parsed;
    }
  }
  return { values };
};


router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, count: tasks.length, data: tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});


router.post('/', async (req, res) => {
  try {
    const { title, description, priority, dueDate } = req.body;

    const { error, values } = validateTaskFields({ priority, dueDate });
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    const task = await Task.create({
      title,
      description,
      ...values,
      user: req.user.id,
    });

    res.status(201).json({ success: true, data: task });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});


router.put('/:id', async (req, res) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    if (task.user.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to update this task' });
    }

    
    // Only allow known fields to change (never the task owner)
    const { title, description, completed, priority, dueDate } = req.body;
    const { error, values } = validateTaskFields({ priority, dueDate });
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }
    const updates = { ...values };
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (completed !== undefined) updates.completed = completed;

    task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, data: task });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});


router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    if (task.user.toString() !== req.user.id) {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this task' });
    }

    await task.deleteOne();

    res.json({ success: true, message: 'Task removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;

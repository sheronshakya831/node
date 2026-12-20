const mongoose = require("mongoose");
const Task = require("../models/Task");

const badDate = (d) => d && isNaN(new Date(d));

exports.getTasks = async (req, res, next) => {
  try {
    res.json(await Task.find({ user: req.userId }).sort({ createdAt: -1 }));
  } catch (err) {
    next(err);
  }
};

exports.createTask = async (req, res, next) => {
  try {
    const { title, description, dueDate } = req.body;
    if (!title || !title.trim())
      return res.status(400).json({ message: "Title is required" });
    if (badDate(dueDate))
      return res.status(400).json({ message: "Invalid due date" });

    const task = await Task.create({
      user: req.userId,
      title,
      description,
      dueDate: dueDate || undefined,
    });
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
};

exports.updateTask = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ message: "Invalid task id" });

    const { title, description, dueDate, isCompleted } = req.body;
    const update = {};

    if (title !== undefined) {
      if (!title.trim())
        return res.status(400).json({ message: "Title cannot be empty" });
      update.title = title;
    }
    if (description !== undefined) update.description = description;
    if (dueDate !== undefined) {
      if (badDate(dueDate))
        return res.status(400).json({ message: "Invalid due date" });
      update.dueDate = dueDate || null;
    }
    if (isCompleted !== undefined) update.isCompleted = !!isCompleted;

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      update,
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (err) {
    next(err);
  }
};

exports.deleteTask = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ message: "Invalid task id" });

    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.status(200).json({ message: "Task deleted", id: task._id });
  } catch (err) {
    next(err);
  }
};
const router = require("express").Router();
const auth = require("../middleware/auth");
const { Task, Mood, Goal, Journal, StudySession } = require("../models");

router.use(auth);

const resources = {
  tasks: { model: Task, fields: ["title", "description", "completed", "dueDate"], required: ["title"] },
  moods: { model: Mood, fields: ["mood", "note", "date"], required: ["mood"] },
  goals: { model: Goal, fields: ["title", "completed", "targetDate"], required: ["title"] },
  journals: { model: Journal, fields: ["title", "content", "date"], required: ["title", "content"] },
  study: { model: StudySession, fields: ["subject", "minutes", "note", "date"], required: ["subject", "minutes"] }
};

for (const [path, config] of Object.entries(resources)) {
  const { model, fields, required } = config;
  router.get(`/${path}`, async (req, res) => {
    try {
      const items = await model.find({ user: req.userId }).sort({ createdAt: -1 }).limit(200);
      res.json(items);
    } catch { res.status(500).json({ message: "Could not load items." }); }
  });

  router.post(`/${path}`, async (req, res) => {
    try {
      const data = {};
      for (const field of fields) if (req.body[field] !== undefined) data[field] = req.body[field];
      for (const field of required) {
        if (data[field] === undefined || data[field] === "") return res.status(400).json({ message: `${field} is required.` });
      }
      const item = await model.create({ ...data, user: req.userId });
      res.status(201).json(item);
    } catch { res.status(400).json({ message: "Please check the information and try again." }); }
  });

  router.patch(`/${path}/:id`, async (req, res) => {
    try {
      const data = {};
      for (const field of fields) if (req.body[field] !== undefined) data[field] = req.body[field];
      const item = await model.findOneAndUpdate(
        { _id: req.params.id, user: req.userId }, { $set: data }, { new: true, runValidators: true }
      );
      if (!item) return res.status(404).json({ message: "Item not found." });
      res.json(item);
    } catch { res.status(400).json({ message: "Could not update item." }); }
  });

  router.delete(`/${path}/:id`, async (req, res) => {
    try {
      const item = await model.findOneAndDelete({ _id: req.params.id, user: req.userId });
      if (!item) return res.status(404).json({ message: "Item not found." });
      res.json({ message: "Deleted successfully." });
    } catch { res.status(400).json({ message: "Could not delete item." }); }
  });
}

module.exports = router;

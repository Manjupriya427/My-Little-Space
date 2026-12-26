const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true }
}, { timestamps: true });

const owned = { user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true } };

const taskSchema = new mongoose.Schema({
  ...owned,
  title: { type: String, required: true, trim: true, maxlength: 140 },
  description: { type: String, default: "", maxlength: 500 },
  completed: { type: Boolean, default: false },
  dueDate: { type: Date, default: null }
}, { timestamps: true });

const moodSchema = new mongoose.Schema({
  ...owned,
  mood: { type: String, required: true, enum: ["Happy", "Calm", "Okay", "Sad", "Stressed", "Excited"] },
  note: { type: String, default: "", maxlength: 500 },
  date: { type: Date, default: Date.now }
}, { timestamps: true });

const goalSchema = new mongoose.Schema({
  ...owned,
  title: { type: String, required: true, trim: true, maxlength: 140 },
  completed: { type: Boolean, default: false },
  targetDate: { type: Date, default: null }
}, { timestamps: true });

const journalSchema = new mongoose.Schema({
  ...owned,
  title: { type: String, required: true, trim: true, maxlength: 140 },
  content: { type: String, required: true, maxlength: 10000 },
  date: { type: Date, default: Date.now }
}, { timestamps: true });

const studySchema = new mongoose.Schema({
  ...owned,
  subject: { type: String, required: true, trim: true, maxlength: 100 },
  minutes: { type: Number, required: true, min: 1, max: 1440 },
  note: { type: String, default: "", maxlength: 500 },
  date: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = {
  User: mongoose.model("User", userSchema),
  Task: mongoose.model("Task", taskSchema),
  Mood: mongoose.model("Mood", moodSchema),
  Goal: mongoose.model("Goal", goalSchema),
  Journal: mongoose.model("Journal", journalSchema),
  StudySession: mongoose.model("StudySession", studySchema)
};

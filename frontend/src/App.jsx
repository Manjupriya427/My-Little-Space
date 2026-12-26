
import { useEffect, useMemo, useState } from "react";
import {
  Moon, LayoutDashboard, CheckSquare, Smile, Target, BookHeart,
  BookOpen, LogOut, Plus, Trash2, Check, Sparkles, Menu, X,
  Clock3, CalendarDays, Heart, Send, ChevronLeft, ChevronRight,
  Pencil, Save, XCircle
} from "lucide-react";
import { request } from "./api";

const nav = [
  ["Dashboard", LayoutDashboard],
  ["My Tasks", CheckSquare],
  ["Mood Tracker", Smile],
  ["My Goals", Target],
  ["My Journal", BookHeart],
  ["Study Space", BookOpen]
];

const moodOptions = ["Happy", "Calm", "Okay", "Sad", "Stressed", "Excited"];

const moodEmoji = {
  Happy: "😊",
  Calm: "😌",
  Okay: "🙂",
  Sad: "🥺",
  Stressed: "😵‍💫",
  Excited: "🤩"
};

// Date helpers
function getDateKey(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toDateInputValue(date) {
  return getDateKey(date || new Date());
}

function formatDate(date) {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("mls_token") || ""
  );

  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("mls_user") || "null")
  );

  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [page, setPage] = useState("Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [data, setData] = useState({
    tasks: [],
    moods: [],
    goals: [],
    journals: [],
    study: []
  });

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const [taskTitle, setTaskTitle] = useState("");
  const [goalTitle, setGoalTitle] = useState("");

  const [journalTitle, setJournalTitle] = useState("");
  const [journalContent, setJournalContent] = useState("");

  const [subject, setSubject] = useState("");
  const [minutes, setMinutes] = useState("30");
  const [studyNote, setStudyNote] = useState("");

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });

  const completedTasks = useMemo(
    () => data.tasks.filter(t => t.completed).length,
    [data.tasks]
  );

  const studyMinutes = useMemo(
    () => data.study.reduce(
      (sum, s) => sum + Number(s.minutes || 0),
      0
    ),
    [data.study]
  );

  // Load all user data
  async function loadAll(currentToken = token) {
    setLoading(true);
    setError("");

    try {
      const [tasks, moodsData, goals, journals, study] =
        await Promise.all(
          ["tasks", "moods", "goals", "journals", "study"].map(
            path => request(`/${path}`, { token: currentToken })
          )
        );

      setData({
        tasks,
        moods: moodsData,
        goals,
        journals,
        study
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) loadAll(token);
  }, [token]);

  // Login and registration
  async function submitAuth(e) {
    e.preventDefault();
    setError("");

    try {
      const result = await request(`/auth/${authMode}`, {
        method: "POST",
        body: JSON.stringify(authForm)
      });

      localStorage.setItem("mls_token", result.token);
      localStorage.setItem("mls_user", JSON.stringify(result.user));

      setToken(result.token);
      setUser(result.user);
    } catch (e) {
      setError(e.message);
    }
  }

  // Logout
  function logout() {
    localStorage.removeItem("mls_token");
    localStorage.removeItem("mls_user");

    setToken("");
    setUser(null);

    setData({
      tasks: [],
      moods: [],
      goals: [],
      journals: [],
      study: []
    });
  }

  // Create data
  async function createItem(path, body, reset) {
    setError("");
    setNotice("");

    try {
      await request(`/${path}`, {
        method: "POST",
        token,
        body: JSON.stringify(body)
      });

      reset?.();
      await loadAll();
      setNotice("Saved to your little space ✨");
    } catch (e) {
      setError(e.message);
    }
  }

  // Update data
  async function patchItem(path, id, body) {
    setError("");
    setNotice("");

    try {
      await request(`/${path}/${id}`, {
        method: "PATCH",
        token,
        body: JSON.stringify(body)
      });

      await loadAll();
      setNotice("Changes saved successfully ✨");
    } catch (e) {
      setError(e.message);
    }
  }

  // Delete data
  async function removeItem(path, id) {
    if (!window.confirm("Delete this item?")) return;

    try {
      await request(`/${path}/${id}`, {
        method: "DELETE",
        token
      });

      await loadAll();
      setNotice("Item deleted.");
    } catch (e) {
      setError(e.message);
    }
  }

  // Authentication screen
  if (!token) {
    return (
      <div className="auth-shell">
        <div className="auth-card">
          <div className="brand-mark">
            <Moon size={25} />
          </div>

          <p className="eyebrow">A LITTLE PLACE FOR YOU</p>

          <h1>
            My Little Space <span>🌙</span>
          </h1>

          <p className="muted">
            Welcome to your little universe ✨
          </p>

          <form onSubmit={submitAuth} className="stack-form">
            {authMode === "register" && (
              <input
                placeholder="Your name"
                value={authForm.name}
                onChange={e =>
                  setAuthForm({
                    ...authForm,
                    name: e.target.value
                  })
                }
                required
              />
            )}

            <input
              type="email"
              placeholder="Email address"
              value={authForm.email}
              onChange={e =>
                setAuthForm({
                  ...authForm,
                  email: e.target.value
                })
              }
              required
            />

            <input
              type="password"
              placeholder="Password (at least 8 characters)"
              minLength="8"
              value={authForm.password}
              onChange={e =>
                setAuthForm({
                  ...authForm,
                  password: e.target.value
                })
              }
              required
            />

            <button className="primary-btn" type="submit">
              {authMode === "login"
                ? "Enter my space"
                : "Create my space"}
              <Sparkles size={16} />
            </button>
          </form>

          {error && <p className="error">{error}</p>}

          <p className="switch-auth">
            {authMode === "login"
              ? "New here?"
              : "Already have an account?"}

            <button
              type="button"
              onClick={() => {
                setAuthMode(
                  authMode === "login" ? "register" : "login"
                );
                setError("");
              }}
            >
              {authMode === "login"
                ? "Create an account"
                : "Sign in"}
            </button>
          </p>

          <p className="tiny-note">
            Your journal and personal entries are linked to your account.
          </p>
        </div>
      </div>
    );
  }

  // Form handlers
  const addTask = e => {
    e.preventDefault();

    if (taskTitle.trim()) {
      createItem(
        "tasks",
        { title: taskTitle.trim() },
        () => setTaskTitle("")
      );
    }
  };

  const addGoal = e => {
    e.preventDefault();

    if (goalTitle.trim()) {
      createItem(
        "goals",
        { title: goalTitle.trim() },
        () => setGoalTitle("")
      );
    }
  };

  const addJournal = e => {
    e.preventDefault();

    if (journalTitle.trim() && journalContent.trim()) {
      createItem(
        "journals",
        {
          title: journalTitle.trim(),
          content: journalContent.trim()
        },
        () => {
          setJournalTitle("");
          setJournalContent("");
        }
      );
    }
  };

  const addStudy = e => {
    e.preventDefault();

    if (subject.trim() && Number(minutes) > 0) {
      createItem(
        "study",
        {
          subject: subject.trim(),
          minutes: Number(minutes),
          note: studyNote,
          date: new Date().toISOString()
        },
        () => {
          setSubject("");
          setMinutes("30");
          setStudyNote("");
        }
      );
    }
  };

  return (
    <div className="app-shell">

      {/* SIDEBAR */}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Moon size={21} />
          </div>

          <div>
            <strong>My Little Space</strong>
            <small>your personal universe</small>
          </div>

          <button
            className="close-menu"
            onClick={() => setMobileOpen(false)}
          >
            <X />
          </button>
        </div>

        <p className="nav-label">YOUR SPACE</p>

        <nav>
          {nav.map(([label, Icon]) => (
            <button
              key={label}
              className={`nav-link ${
                page === label ? "active" : ""
              }`}
              onClick={() => {
                setPage(label);
                setMobileOpen(false);
              }}
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="tiny-moon">☾</div>

          <p>
            Take it one day
            <br />
            at a time.
          </p>

          <button className="logout-btn" onClick={logout}>
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      {/* MAIN AREA */}
      <main className="main-area">

        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMobileOpen(true)}
          >
            <Menu />
          </button>

          <span className="top-date">
            <CalendarDays size={15} />
            {today}
          </span>

          <div className="profile">
            <span className="avatar">
              {(user?.name || "M").charAt(0).toUpperCase()}
            </span>
            <span>{user?.name || "Friend"}</span>
          </div>
        </header>

        <div className="content">

          <section className="welcome">
            <div>
              <p className="eyebrow">A FRESH LITTLE START</p>

              <h1>
                {page === "Dashboard"
                  ? `Welcome, ${user?.name || "friend"} ✨`
                  : page}
              </h1>

              <p>
                {page === "Dashboard"
                  ? "Welcome to your little universe. Make today your own."
                  : "A gentle space to grow, reflect and celebrate your little steps."}
              </p>
            </div>

            <div className="welcome-art">
              ☾<span>✦</span>
            </div>
          </section>

          {error && <div className="alert error">{error}</div>}
          {notice && <div className="alert success">{notice}</div>}

          {loading && (
            <p className="muted">Loading your space...</p>
          )}

          {/* DASHBOARD */}
          {page === "Dashboard" && (
            <Dashboard
              data={data}
              completedTasks={completedTasks}
              studyMinutes={studyMinutes}
              setPage={setPage}
              patchItem={patchItem}
              removeItem={removeItem}
            />
          )}

          {/* TASKS */}
          {page === "My Tasks" && (
            <section className="panel">
              <PanelHeading
                icon={<CheckSquare />}
                title="My Tasks"
                subtitle="Small steps still move you forward."
              />

              <form className="inline-form" onSubmit={addTask}>
                <input
                  value={taskTitle}
                  onChange={e => setTaskTitle(e.target.value)}
                  placeholder="What would you like to do?"
                  required
                />

                <button className="primary-btn">
                  <Plus size={17} />
                  Add task
                </button>
              </form>

              <TaskList
                tasks={data.tasks}
                patchItem={patchItem}
                removeItem={removeItem}
              />
            </section>
          )}

          {/* MOOD TRACKER */}
          {page === "Mood Tracker" && (
            <MoodTracker
              moods={data.moods}
              createItem={createItem}
              removeItem={removeItem}
            />
          )}

          {/* GOALS */}
          {page === "My Goals" && (
            <section className="panel">
              <PanelHeading
                icon={<Target />}
                title="My Goals"
                subtitle="Dream big, begin small."
              />

              <form className="inline-form" onSubmit={addGoal}>
                <input
                  value={goalTitle}
                  onChange={e => setGoalTitle(e.target.value)}
                  placeholder="Write a goal..."
                  required
                />

                <button className="primary-btn">
                  <Plus size={17} />
                  Add goal
                </button>
              </form>

              <div className="list-stack">
                {data.goals.map(g => (
                  <div className="list-row" key={g._id}>
                    <button
                      className={`check-circle ${
                        g.completed ? "checked" : ""
                      }`}
                      onClick={() =>
                        patchItem("goals", g._id, {
                          completed: !g.completed
                        })
                      }
                    >
                      {g.completed && <Check size={14} />}
                    </button>

                    <span className={g.completed ? "done" : ""}>
                      {g.title}
                    </span>

                    <button
                      className="icon-btn"
                      onClick={() => removeItem("goals", g._id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              {!data.goals.length && (
                <p className="empty-state">
                  No goals yet. Add your first little dream ✨
                </p>
              )}
            </section>
          )}

          {/* JOURNAL */}
          {page === "My Journal" && (
            <JournalSection
              journals={data.journals}
              addJournal={addJournal}
              journalTitle={journalTitle}
              setJournalTitle={setJournalTitle}
              journalContent={journalContent}
              setJournalContent={setJournalContent}
              removeItem={removeItem}
            />
          )}

          {/* STUDY SPACE */}
          {page === "Study Space" && (
            <StudySpace
              study={data.study}
              studyMinutes={studyMinutes}
              addStudy={addStudy}
              subject={subject}
              setSubject={setSubject}
              minutes={minutes}
              setMinutes={setMinutes}
              studyNote={studyNote}
              setStudyNote={setStudyNote}
              patchItem={patchItem}
              removeItem={removeItem}
            />
          )}

          <footer>
            Made with a little love <span>♡</span> — your space, your pace.
          </footer>
        </div>
      </main>
    </div>
  );
}

// PANEL HEADING
function PanelHeading({ icon, title, subtitle }) {
  return (
    <div className="panel-heading">
      <div className="panel-icon">{icon}</div>

      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}

// TASK LIST
function TaskList({ tasks, patchItem, removeItem }) {
  if (!tasks.length) {
    return (
      <p className="empty-state">
        No tasks yet. Add one little step above ✨
      </p>
    );
  }

  return (
    <div className="list-stack">
      {tasks.map(task => (
        <div className="list-row" key={task._id}>
          <button
            className={`check-circle ${
              task.completed ? "checked" : ""
            }`}
            onClick={() =>
              patchItem("tasks", task._id, {
                completed: !task.completed
              })
            }
          >
            {task.completed && <Check size={14} />}
          </button>

          <div className="task-text">
            <span className={task.completed ? "done" : ""}>
              {task.title}
            </span>

            {task.description && <small>{task.description}</small>}
          </div>

          <button
            className="icon-btn"
            onClick={() => removeItem("tasks", task._id)}
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}

// MOOD TRACKER CALENDAR
function MoodTracker({ moods, createItem, removeItem }) {
  const [selectedMood, setSelectedMood] = useState("Happy");
  const [note, setNote] = useState("");

  const [selectedDate, setSelectedDate] = useState(
    getDateKey(new Date())
  );

  const [currentMonth, setCurrentMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );

  const moodByDate = useMemo(() => {
    const result = {};

    // The API returns newest entries first.
    moods.forEach(item => {
      const key = getDateKey(item.date);

      if (!result[key]) {
        result[key] = item;
      }
    });

    return result;
  }, [moods]);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from(
      { length: daysInMonth },
      (_, index) => new Date(year, month, index + 1)
    )
  ];

  const selectedEntry = moodByDate[selectedDate];

  function changeMonth(amount) {
    setCurrentMonth(new Date(year, month + amount, 1));
  }

  function selectDate(date) {
    const key = getDateKey(date);
    setSelectedDate(key);

    const existing = moodByDate[key];

    if (existing) {
      setSelectedMood(existing.mood);
      setNote(existing.note || "");
    } else {
      setSelectedMood("Happy");
      setNote("");
    }
  }

  function saveMood(e) {
    e.preventDefault();

    createItem(
      "moods",
      {
        mood: selectedMood,
        note,
        date: new Date(`${selectedDate}T12:00:00`).toISOString()
      },
      () => setNote("")
    );
  }

  return (
    <section className="panel">
      <PanelHeading
        icon={<Heart />}
        title="My Mood Calendar"
        subtitle="Every feeling has a place in your little universe."
      />

      <div className="mood-calendar">
        <div className="calendar-header">
          <button
            type="button"
            className="calendar-nav"
            onClick={() => changeMonth(-1)}
          >
            <ChevronLeft />
          </button>

          <h2>
            {currentMonth.toLocaleDateString("en-US", {
              month: "long",
              year: "numeric"
            })}
          </h2>

          <button
            type="button"
            className="calendar-nav"
            onClick={() => changeMonth(1)}
          >
            <ChevronRight />
          </button>
        </div>

        <div className="calendar-grid">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
            <div className="calendar-weekday" key={day}>
              {day}
            </div>
          ))}

          {calendarDays.map((date, index) => {
            if (!date) {
              return (
                <div
                  className="calendar-empty"
                  key={`empty-${index}`}
                />
              );
            }

            const key = getDateKey(date);
            const entry = moodByDate[key];

            const isSelected = selectedDate === key;
            const isToday = getDateKey(new Date()) === key;

            return (
              <button
                type="button"
                key={key}
                className={`calendar-day ${
                  isSelected ? "selected-day" : ""
                } ${isToday ? "today" : ""}`}
                onClick={() => selectDate(date)}
              >
                <span>{date.getDate()}</span>

                {entry && (
                  <span className="calendar-mood">
                    {moodEmoji[entry.mood] || "🙂"}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <p className="calendar-hint">
          ✨ Select any date to record or view your mood.
        </p>
      </div>

      <div className="mood-entry">
        <h3>
          How did you feel on{" "}
          {new Date(`${selectedDate}T12:00:00`).toLocaleDateString(
            "en-IN",
            {
              day: "numeric",
              month: "long",
              year: "numeric"
            }
          )}
          ?
        </h3>

        <form onSubmit={saveMood} className="stack-form">
          <div className="mood-grid">
            {moodOptions.map(item => (
              <button
                type="button"
                key={item}
                className={`mood-choice ${
                  selectedMood === item ? "selected" : ""
                }`}
                onClick={() => setSelectedMood(item)}
              >
                <span>{moodEmoji[item]}</span>
                {item}
              </button>
            ))}
          </div>

          <textarea
            value={note}
            onChange={e => setNote(e.target.value)}
            placeholder="Write a little about how you feel..."
          />

          <button className="primary-btn" type="submit">
            Save mood <Heart size={16} />
          </button>
        </form>
      </div>

      {selectedEntry && (
        <div className="selected-mood-info">
          <span>{moodEmoji[selectedEntry.mood]}</span>

          <div>
            <strong>{selectedEntry.mood}</strong>
            <p>{selectedEntry.note || "No note added."}</p>
          </div>
        </div>
      )}

      <div className="mood-history">
        <h3>Your Mood History</h3>

        {moods.length === 0 ? (
          <p className="empty-state">
            Your mood journey starts here 💜
          </p>
        ) : (
          <div className="history-list">
            {moods.map(item => (
              <div className="history-item" key={item._id}>
                <span className="history-emoji">
                  {moodEmoji[item.mood]}
                </span>

                <div>
                  <strong>{item.mood}</strong>
                  <p>{item.note || "No note added"}</p>
                  <small>{formatDate(item.date)}</small>
                </div>

                <button
                  className="icon-btn"
                  onClick={() => removeItem("moods", item._id)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// STUDY SPACE WITH EDITABLE TABLE
function StudySpace({
  study,
  studyMinutes,
  addStudy,
  subject,
  setSubject,
  minutes,
  setMinutes,
  studyNote,
  setStudyNote,
  patchItem,
  removeItem
}) {
  const [editingId, setEditingId] = useState(null);

  const [editForm, setEditForm] = useState({
    subject: "",
    minutes: "",
    note: "",
    date: ""
  });

  function startEditing(item) {
    setEditingId(item._id);

    setEditForm({
      subject: item.subject || "",
      minutes: String(item.minutes || 30),
      note: item.note || "",
      date: toDateInputValue(item.date)
    });
  }

  function cancelEditing() {
    setEditingId(null);

    setEditForm({
      subject: "",
      minutes: "",
      note: "",
      date: ""
    });
  }

  async function saveEditing(id) {
    if (!editForm.subject.trim() || Number(editForm.minutes) <= 0) {
      return;
    }

    await patchItem("study", id, {
      subject: editForm.subject.trim(),
      minutes: Number(editForm.minutes),
      note: editForm.note,
      date: new Date(
        `${editForm.date}T12:00:00`
      ).toISOString()
    });

    cancelEditing();
  }

  return (
    <section className="panel">
      <PanelHeading
        icon={<BookOpen />}
        title="Study Space"
        subtitle="Every focused minute is progress."
      />

      <div className="study-total">
        <Clock3 />

        <div>
          <strong>
            {Math.floor(studyMinutes / 60)}h {studyMinutes % 60}m
          </strong>

          <small>Total study time recorded</small>
        </div>
      </div>

      <h3 className="study-form-title">Add a study session</h3>

      <form className="stack-form study-add-form" onSubmit={addStudy}>
        <input
          value={subject}
          onChange={e => setSubject(e.target.value)}
          placeholder="Subject or topic"
          required
        />

        <div className="inline-form">
          <input
            type="number"
            min="1"
            max="1440"
            value={minutes}
            onChange={e => setMinutes(e.target.value)}
            placeholder="Duration in minutes"
            required
          />

          <input
            value={studyNote}
            onChange={e => setStudyNote(e.target.value)}
            placeholder="Optional note"
          />
        </div>

        <button className="primary-btn" type="submit">
          <Plus size={16} />
          Save study session
        </button>
      </form>

      <div className="study-table-section">
        <h3>Your Study History</h3>

        {!study.length ? (
          <p className="empty-state">
            No study sessions yet. Start your learning journey 📚
          </p>
        ) : (
          <div className="table-scroll">
            <table className="study-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Subject</th>
                  <th>Duration</th>
                  <th>Notes</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {study.map(item => (
                  <tr key={item._id}>
                    {editingId === item._id ? (
                      <>
                        <td>
                          <input
                            className="table-input"
                            type="date"
                            value={editForm.date}
                            onChange={e =>
                              setEditForm({
                                ...editForm,
                                date: e.target.value
                              })
                            }
                          />
                        </td>

                        <td>
                          <input
                            className="table-input"
                            value={editForm.subject}
                            onChange={e =>
                              setEditForm({
                                ...editForm,
                                subject: e.target.value
                              })
                            }
                          />
                        </td>

                        <td>
                          <input
                            className="table-input"
                            type="number"
                            min="1"
                            max="1440"
                            value={editForm.minutes}
                            onChange={e =>
                              setEditForm({
                                ...editForm,
                                minutes: e.target.value
                              })
                            }
                          />
                        </td>

                        <td>
                          <input
                            className="table-input"
                            value={editForm.note}
                            onChange={e =>
                              setEditForm({
                                ...editForm,
                                note: e.target.value
                              })
                            }
                          />
                        </td>

                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              className="icon-btn"
                              title="Save changes"
                              onClick={() => saveEditing(item._id)}
                            >
                              <Save size={17} />
                            </button>

                            <button
                              type="button"
                              className="icon-btn"
                              title="Cancel editing"
                              onClick={cancelEditing}
                            >
                              <XCircle size={17} />
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td>{formatDate(item.date)}</td>
                        <td><strong>{item.subject}</strong></td>
                        <td>{item.minutes} min</td>
                        <td>{item.note || "—"}</td>

                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              className="icon-btn"
                              title="Edit session"
                              onClick={() => startEditing(item)}
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              type="button"
                              className="icon-btn"
                              title="Delete session"
                              onClick={() =>
                                removeItem("study", item._id)
                              }
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

// PERSONAL JOURNAL
function JournalSection({
  journals,
  addJournal,
  journalTitle,
  setJournalTitle,
  journalContent,
  setJournalContent,
  removeItem
}) {
  const [search, setSearch] = useState("");
  const [selectedJournal, setSelectedJournal] = useState(null);

  const filteredJournals = journals.filter(journal => {
    const text = `${journal.title} ${journal.content}`.toLowerCase();
    return text.includes(search.toLowerCase());
  });

  return (
    <section className="panel">
      <PanelHeading
        icon={<BookHeart />}
        title="My Journal"
        subtitle="A quiet place for your thoughts. Your entries are linked to your account."
      />

      <div className="journal-writing-area">
        <div className="journal-writing-heading">
          <span>✧ A page for today ✧</span>
          <small>{formatDate(new Date())}</small>
        </div>

        <form className="stack-form" onSubmit={addJournal}>
          <input
            value={journalTitle}
            onChange={e => setJournalTitle(e.target.value)}
            placeholder="Give this entry a title..."
            required
          />

          <textarea
            className="journal-input"
            value={journalContent}
            onChange={e => setJournalContent(e.target.value)}
            placeholder="Dear diary...

How was your day?
What made you smile?
What did you learn about yourself today?"
            required
          />

          <button className="primary-btn" type="submit">
            <Send size={16} />
            Save my entry
          </button>
        </form>
      </div>

      <div className="journal-history">
        <div className="journal-history-heading">
          <div>
            <h3>My Diary Pages</h3>
            <p>Your thoughts, memories and little moments.</p>
          </div>

          <span>{journals.length} entries</span>
        </div>

        <input
          className="journal-search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search your diary..."
        />

        {filteredJournals.length === 0 ? (
          <p className="empty-state">
            {journals.length
              ? "No matching diary entries found."
              : "Your diary is waiting for its first story 💜"}
          </p>
        ) : (
          <div className="journal-grid">
            {filteredJournals.map(journal => (
              <article className="journal-card" key={journal._id}>
                <div className="journal-card-top">
                  <small>{formatDate(journal.date)}</small>

                  <button
                    className="icon-btn"
                    onClick={() =>
                      removeItem("journals", journal._id)
                    }
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <h3>{journal.title}</h3>

                <p>
                  {journal.content.length > 180
                    ? `${journal.content.slice(0, 180)}...`
                    : journal.content}
                </p>

                <button
                  className="text-btn"
                  onClick={() => setSelectedJournal(journal)}
                >
                  Read full entry →
                </button>
              </article>
            ))}
          </div>
        )}
      </div>

      {selectedJournal && (
        <div className="journal-modal">
          <div className="journal-modal-card">
            <button
              className="icon-btn journal-modal-close"
              onClick={() => setSelectedJournal(null)}
            >
              <X />
            </button>

            <p className="eyebrow">A PAGE FROM MY JOURNAL</p>

            <h2>{selectedJournal.title}</h2>

            <small>{formatDate(selectedJournal.date)}</small>

            <p className="journal-full-content">
              {selectedJournal.content}
            </p>

            <button
              className="primary-btn"
              onClick={() => setSelectedJournal(null)}
            >
              Close entry
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

// DASHBOARD
function Dashboard({
  data,
  completedTasks,
  studyMinutes,
  setPage,
  patchItem,
  removeItem
}) {
  const pending = data.tasks.length - completedTasks;

  return (
    <>
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-icon lilac">
            <CheckSquare />
          </span>

          <small>Tasks completed</small>

          <strong>
            {completedTasks}
            <em> / {data.tasks.length}</em>
          </strong>
        </div>

        <div className="stat-card">
          <span className="stat-icon pink">
            <Smile />
          </span>

          <small>Mood entries</small>
          <strong>{data.moods.length}</strong>
        </div>

        <div className="stat-card">
          <span className="stat-icon peach">
            <Target />
          </span>

          <small>Goals achieved</small>

          <strong>
            {data.goals.filter(g => g.completed).length}
            <em> / {data.goals.length}</em>
          </strong>
        </div>

        <div className="stat-card">
          <span className="stat-icon blue">
            <Clock3 />
          </span>

          <small>Study time</small>

          <strong>
            {Math.floor(studyMinutes / 60)}h {studyMinutes % 60}m
          </strong>
        </div>
      </div>

      <div className="dashboard-grid">
        <section className="panel task-preview">
          <div className="section-title">
            <div>
              <h2>Today's little steps</h2>
              <p>{pending} things waiting for you</p>
            </div>

            <button
              className="text-btn"
              onClick={() => setPage("My Tasks")}
            >
              See all
            </button>
          </div>

          <TaskList
            tasks={data.tasks.slice(0, 5)}
            patchItem={patchItem}
            removeItem={removeItem}
          />
        </section>

        <section className="quote-card">
          <div className="quote-stars">✦ ✧ ✦</div>

          <p>
            “You don't have to bloom every day. Rest is part of growing.”
          </p>

          <span>— a gentle reminder</span>

          <div className="quote-moon">☾</div>
        </section>
      </div>

      <div className="quick-links">
        <button onClick={() => setPage("Mood Tracker")}>
          <Smile /> Check in with your mood
        </button>

        <button onClick={() => setPage("My Journal")}>
          <BookHeart /> Write in your journal
        </button>

        <button onClick={() => setPage("Study Space")}>
          <BookOpen /> Record study time
        </button>
      </div>
    </>
  );
}

export default App;

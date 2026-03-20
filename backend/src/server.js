const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = 3001;
const JWT_SECRET = "tempotask_jwt_secret_2024";
const DB_FILE = path.join(__dirname, "../db.json");

app.use(cors());
app.use(express.json());

function readDb() {
  if (!fs.existsSync(DB_FILE)) return null;
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
}

function writeDb(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

function newId() {
  return crypto.randomBytes(8).toString("hex");
}

function initDb() {
  if (readDb()) return;
  const pw = bcrypt.hashSync("admin123", 10);
  const now = new Date().toISOString();
  const db = {
    users: [
      { id: "user1", name: "Super Admin", email: "admin@demo.com", password: pw, role: "superadmin", company_id: null, company_name: null, created_at: now },
      { id: "user2", name: "Acme Manager", email: "manager@demo.com", password: pw, role: "admin", company_id: "company1", company_name: "Acme Inc.", created_at: now },
      { id: "user3", name: "John User", email: "user@demo.com", password: pw, role: "user", company_id: "company1", company_name: "Acme Inc.", created_at: now },
    ],
    companies: [
      { id: "company1", name: "Acme Inc.", logo: "", address: "123 Main St, City", phone: "+1 (555) 123-4567", email: "info@acme.com", website: "https://acme.com", employee_count: 25, status: "active", created_at: now },
      { id: "company2", name: "TechGiant Corp", logo: "", address: "456 Tech Blvd", phone: "+1 (555) 987-6543", email: "info@techgiant.com", website: "https://techgiant.com", employee_count: 120, status: "active", created_at: now },
      { id: "company3", name: "StartupBoost LLC", logo: "", address: "789 Innovation Way", phone: "+1 (555) 456-7890", email: "hello@startupboost.com", website: "https://startupboost.com", employee_count: 8, status: "active", created_at: now },
    ],
    teams: [
      { id: "team1", name: "Engineering", description: "Core development team", company_id: "company1", company_name: "Acme Inc.", created_at: now },
      { id: "team2", name: "Design", description: "UI/UX design team", company_id: "company1", company_name: "Acme Inc.", created_at: now },
    ],
    team_members: [
      { id: "tm1", team_id: "team1", user_id: "user3", name: "John User", email: "user@demo.com", role: "member" },
      { id: "tm2", team_id: "team1", user_id: "user2", name: "Acme Manager", email: "manager@demo.com", role: "lead" },
    ],
    tasks: [
      { id: "task1", title: "Implement dashboard analytics", description: "Create charts and statistics for the main dashboard view.", status: "in progress", priority: "high", due_date: "2024-12-15", company_id: "company1", assignee_id: "user3", assignee_name: "John User", reporter_id: "user2", reporter_name: "Acme Manager", created_at: now },
      { id: "task2", title: "Fix user authentication bug", description: "Users are occasionally getting logged out when navigating between pages.", status: "todo", priority: "urgent", due_date: "2024-12-08", company_id: "company1", assignee_id: "user3", assignee_name: "John User", reporter_id: "user2", reporter_name: "Acme Manager", created_at: now },
      { id: "task3", title: "Update user documentation", description: "Add sections for new features and improve existing guides.", status: "completed", priority: "low", due_date: "2024-12-07", company_id: "company1", assignee_id: "user3", assignee_name: "John User", reporter_id: "user2", reporter_name: "Acme Manager", created_at: now },
      { id: "task4", title: "Design new landing page", description: "Create a modern, responsive landing page design.", status: "in progress", priority: "medium", due_date: "2024-12-20", company_id: "company2", assignee_id: "user3", assignee_name: "John User", reporter_id: "user2", reporter_name: "Acme Manager", created_at: now },
      { id: "task5", title: "Research competitor pricing", description: "Analyze competitor pricing strategies and prepare a report.", status: "todo", priority: "medium", due_date: "2024-12-21", company_id: "company3", assignee_id: "user3", assignee_name: "John User", reporter_id: "user2", reporter_name: "Acme Manager", created_at: now },
    ],
    todos: [
      { id: "todo1", content: "Design chart components", completed: true, task_id: "task1", user_id: "user3",type:"personal", created_at: now },
      { id: "todo2", content: "Implement data fetching", completed: false, task_id: "task1", user_id: "user3",type:"personal", created_at: now },
      { id: "todo3", content: "Add filtering options", completed: false, task_id: "task1", user_id: "user3", created_at: now },
      { id: "todo4", content: "Check token expiration logic", completed: false, task_id: "task2", user_id: "user3", created_at: now },
      { id: "todo5", content: "Update installation guide", completed: true, task_id: "task3", user_id: "user3", created_at: now },
    ],
    comments: [
      { id: "cmt1", content: "Let's prioritize the completion rate chart first.", task_id: "task1", user_id: "user2", user_name: "Acme Manager", created_at: now },
      { id: "cmt2", content: "Documentation looks great!", task_id: "task3", user_id: "user2", user_name: "Acme Manager", created_at: now },
    ],
    activities: [
      { id: "act1", user_name: "Acme Manager", action: "created a new task", target: "Implement dashboard analytics", type: "task", created_at: now },
      { id: "act2", user_name: "John User", action: "completed a todo item", target: "Design chart components", type: "todo", created_at: now },
      { id: "act3", user_name: "Acme Manager", action: "added a comment on", target: "Implement dashboard analytics", type: "comment", created_at: now },
      { id: "act4", user_name: "John User", action: "marked task as completed", target: "Update user documentation", type: "status", created_at: now },
    ],
  };
  writeDb(db);
  console.log("✅ Demo data created!");
}

initDb();

const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token provided" });
  try { req.user = jwt.verify(token, JWT_SECRET); next(); }
  catch { res.status(401).json({ error: "Invalid token" }); }
};

// ─── AUTH ─────────────────────────────────────────────────────────────────────

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const db = readDb();
  const user = db.users.find(u => u.email === email);
  if (!user || !bcrypt.compareSync(password, user.password))
    return res.status(401).json({ error: "Invalid email or password" });
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "7d" });
  const { password: _, ...safe } = user;
  res.json({ token, user: safe });
});

app.post("/api/auth/register", (req, res) => {
  const { name, email, password } = req.body;
  const db = readDb();
  if (db.users.find(u => u.email === email))
    return res.status(400).json({ error: "Email already exists" });
  const newUser = { id: newId(), name, email, password: bcrypt.hashSync(password, 10), role: "user", company_id: null, company_name: null, created_at: new Date().toISOString() };
  db.users.push(newUser);
  writeDb(db);
  const token = jwt.sign({ id: newUser.id, email: newUser.email, role: newUser.role }, JWT_SECRET, { expiresIn: "7d" });
  const { password: _, ...safe } = newUser;
  res.json({ token, user: safe });
});

app.get("/api/auth/me", auth, (req, res) => {
  const db = readDb();
  const user = db.users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  const { password: _, ...safe } = user;
  res.json(safe);
});

// ─── TASKS ────────────────────────────────────────────────────────────────────

app.get("/api/tasks", auth, (req, res) => {
  const db = readDb();
  const user = db.users.find(u => u.id === req.user.id);
  let tasks = user.role === "superadmin" ? db.tasks : db.tasks.filter(t => t.company_id === user.company_id);
  res.json(tasks.map(t => ({ ...t, todos: db.todos.filter(td => td.task_id === t.id), comments: db.comments.filter(c => c.task_id === t.id), attachments: [] })));
});

app.get("/api/tasks/:id", auth, (req, res) => {
  const db = readDb();
  const task = db.tasks.find(t => t.id === req.params.id);
  if (!task) return res.status(404).json({ error: "Task not found" });
  res.json({ ...task, todos: db.todos.filter(td => td.task_id === task.id), comments: db.comments.filter(c => c.task_id === task.id), attachments: [] });
});

app.post("/api/tasks", auth, (req, res) => {
  const db = readDb();
  const user = db.users.find(u => u.id === req.user.id);
  const task = { id: newId(), ...req.body, reporter_id: user.id, reporter_name: user.name, company_id: req.body.company_id || user.company_id, created_at: new Date().toISOString() };
  db.tasks.push(task);
  db.activities.unshift({ id: newId(), user_name: user.name, action: "created a new task", target: task.title, type: "task", created_at: new Date().toISOString() });
  writeDb(db);
  res.json({ ...task, todos: [], comments: [], attachments: [] });
});

app.put("/api/tasks/:id", auth, (req, res) => {
  const db = readDb();
  const idx = db.tasks.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Task not found" });
  db.tasks[idx] = { ...db.tasks[idx], ...req.body };
  writeDb(db);
  const task = db.tasks[idx];
  res.json({ ...task, todos: db.todos.filter(td => td.task_id === task.id), comments: db.comments.filter(c => c.task_id === task.id), attachments: [] });
});

app.delete("/api/tasks/:id", auth, (req, res) => {
  const db = readDb();
  db.tasks = db.tasks.filter(t => t.id !== req.params.id);
  db.todos = db.todos.filter(td => td.task_id !== req.params.id);
  db.comments = db.comments.filter(c => c.task_id !== req.params.id);
  writeDb(db);
  res.json({ success: true });
});

// ─── TODOS ────────────────────────────────────────────────────────────────────

// ─── TODOS ────────────────────────────────────────────────────────────────────

app.get("/api/todos", auth, (req, res) => {
  const db = readDb();
  const { type } = req.query;
  let todos = db.todos.filter(t => t.user_id === req.user.id && !t.task_id);
  if (type) todos = todos.filter(t => t.type === type);
  res.json(todos);
});

app.post("/api/todos", auth, (req, res) => {
  const db = readDb();
  const todo = { id: newId(), ...req.body, user_id: req.user.id, completed: false, created_at: new Date().toISOString() };
  db.todos.push(todo);
  writeDb(db);
  res.json(todo);
});

app.put("/api/todos/:id", auth, (req, res) => {
  const db = readDb();
  const idx = db.todos.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Todo not found" });
  db.todos[idx] = { ...db.todos[idx], ...req.body };
  writeDb(db);
  res.json(db.todos[idx]);
});

app.delete("/api/todos/:id", auth, (req, res) => {
  const db = readDb();
  db.todos = db.todos.filter(t => t.id !== req.params.id);
  writeDb(db);
  res.json({ success: true });
});

// ─── COMMENTS ────────────────────────────────────────────────────────────────

app.post("/api/comments", auth, (req, res) => {
  const db = readDb();
  const user = db.users.find(u => u.id === req.user.id);
  const comment = { id: newId(), ...req.body, user_id: req.user.id, user_name: user.name, created_at: new Date().toISOString() };
  db.comments.push(comment);
  writeDb(db);
  res.json(comment);
});

// ─── COMPANIES ───────────────────────────────────────────────────────────────

app.get("/api/companies", auth, (req, res) => {
  const db = readDb();
  res.json(db.companies);
});

app.get("/api/companies/:id", auth, (req, res) => {
  const db = readDb();
  const company = db.companies.find(c => c.id === req.params.id);
  if (!company) return res.status(404).json({ error: "Company not found" });
  res.json({ ...company, tasks: db.tasks.filter(t => t.company_id === company.id), members: db.users.filter(u => u.company_id === company.id).map(({ password: _, ...u }) => u) });
});

app.post("/api/companies", auth, (req, res) => {
  const db = readDb();
  const company = { id: newId(), ...req.body, created_at: new Date().toISOString() };
  db.companies.push(company);
  writeDb(db);
  res.json(company);
});

app.put("/api/companies/:id", auth, (req, res) => {
  const db = readDb();
  const idx = db.companies.findIndex(c => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Company not found" });
  db.companies[idx] = { ...db.companies[idx], ...req.body };
  writeDb(db);
  res.json(db.companies[idx]);
});

app.delete("/api/companies/:id", auth, (req, res) => {
  const db = readDb();
  db.companies = db.companies.filter(c => c.id !== req.params.id);
  writeDb(db);
  res.json({ success: true });
});

// ─── TEAMS ────────────────────────────────────────────────────────────────────

app.get("/api/teams", auth, (req, res) => {
  const db = readDb();
  const user = db.users.find(u => u.id === req.user.id);
  const teams = user.role === "superadmin" ? db.teams : db.teams.filter(t => t.company_id === user.company_id);
  res.json(teams.map(t => ({ ...t, members: db.team_members.filter(m => m.team_id === t.id) })));
});

app.get("/api/teams/:id", auth, (req, res) => {
  const db = readDb();
  const team = db.teams.find(t => t.id === req.params.id);
  if (!team) return res.status(404).json({ error: "Team not found" });
  res.json({ ...team, members: db.team_members.filter(m => m.team_id === team.id) });
});

app.post("/api/teams", auth, (req, res) => {
  const db = readDb();
  const user = db.users.find(u => u.id === req.user.id);
  const company = db.companies.find(c => c.id === (req.body.company_id || user.company_id));
  const team = { id: newId(), ...req.body, company_id: req.body.company_id || user.company_id, company_name: company?.name || "", created_at: new Date().toISOString() };
  db.teams.push(team);
  writeDb(db);
  res.json({ ...team, members: [] });
});

app.put("/api/teams/:id", auth, (req, res) => {
  const db = readDb();
  const idx = db.teams.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Team not found" });
  const company = db.companies.find(c => c.id === req.body.company_id);
  db.teams[idx] = { ...db.teams[idx], ...req.body, company_name: company?.name || db.teams[idx].company_name };
  writeDb(db);
  res.json({ ...db.teams[idx], members: db.team_members.filter(m => m.team_id === req.params.id) });
});

app.delete("/api/teams/:id", auth, (req, res) => {
  const db = readDb();
  db.teams = db.teams.filter(t => t.id !== req.params.id);
  db.team_members = db.team_members.filter(m => m.team_id !== req.params.id);
  writeDb(db);
  res.json({ success: true });
});

// ─── USERS ────────────────────────────────────────────────────────────────────

app.get("/api/users", auth, (req, res) => {
  const db = readDb();
  const user = db.users.find(u => u.id === req.user.id);
  const users = user.role === "superadmin" ? db.users : db.users.filter(u => u.company_id === user.company_id);
  res.json(users.map(({ password: _, ...u }) => u));
});

// ─── ANALYTICS ───────────────────────────────────────────────────────────────

app.get("/api/analytics", auth, (req, res) => {
  const db = readDb();
  const user = db.users.find(u => u.id === req.user.id);
  const tasks = user.role === "superadmin" ? db.tasks : db.tasks.filter(t => t.company_id === user.company_id);
  const byStatus = { todo: 0, "in progress": 0, completed: 0, blocked: 0 };
  const byPriority = { low: 0, medium: 0, high: 0, urgent: 0 };
  tasks.forEach(t => {
    byStatus[t.status] = (byStatus[t.status] || 0) + 1;
    byPriority[t.priority] = (byPriority[t.priority] || 0) + 1;
  });
  res.json({ totalTasks: tasks.length, byStatus, byPriority, totalCompanies: db.companies.length, totalUsers: db.users.length, recentActivities: db.activities.slice(0, 10) });
});

app.get("/api/team-members", auth, (req, res) => {
  const db = readDb();
  res.json(db.team_members);
});

app.post("/api/team-members", auth, (req, res) => {
  const db = readDb();
  const member = { id: newId(), ...req.body, created_at: new Date().toISOString() };
  db.team_members.push(member);
  writeDb(db);
  res.json(member);
});

app.put("/api/team-members/:id", auth, (req, res) => {
  const db = readDb();
  const idx = db.team_members.findIndex(m => m.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Member not found" });
  db.team_members[idx] = { ...db.team_members[idx], ...req.body };
  writeDb(db);
  res.json(db.team_members[idx]);
});

app.delete("/api/team-members/:id", auth, (req, res) => {
  const db = readDb();
  db.team_members = db.team_members.filter(m => m.id !== req.params.id);
  writeDb(db);
  res.json({ success: true });
});

// ─── START ────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`\n🚀 TempoTask backend running at http://localhost:${PORT}`);
  console.log(`\n📋 Demo accounts:`);
  console.log(`   SuperAdmin → admin@demo.com    / admin123`);
  console.log(`   Admin      → manager@demo.com  / admin123`);
  console.log(`   User       → user@demo.com     / admin123\n`);
});
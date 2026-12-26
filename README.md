# My Little Space 🌙

A personal productivity and reflection app built with React + Vite, Express, and MongoDB.

## Features
- Register and sign in (JWT authentication; each account sees only its own data)
- Dashboard overview
- Daily tasks (create, complete, delete)
- Mood tracker
- Daily goals (create, mark complete, delete)
- Private journal entries (create and delete)
- Study sessions (record subject, duration and date)
- Lavender Dream responsive UI

## Requirements
- Node.js 20+ recommended
- MongoDB Atlas account or local MongoDB
- VS Code

## 1. Backend setup
Open a terminal:

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and fill in your MongoDB connection string and a long random JWT secret.

Example `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@YOUR_CLUSTER/my_little_space?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

Start backend:
```bash
npm run dev
```
Expected: `MongoDB connected` and `Server running on port 5000`.

## 2. Frontend setup
Open a second terminal:

```bash
cd frontend
npm install
```

Copy `frontend/.env.example` to `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

Start frontend:
```bash
npm run dev
```
Open the URL printed by Vite (usually http://localhost:5173).

## Windows note
If PowerShell blocks `npm.ps1`, use `npm.cmd`:
```cmd
npm.cmd install
npm.cmd run dev
```

## Important security notes
- Never commit either `.env` file. `.gitignore` excludes them.
- Use a unique, strong `JWT_SECRET`.
- Keep your MongoDB password private; never paste it into chat or GitHub.
- The journal API requires a signed-in account and only returns that account's entries.
- For production, set `CLIENT_URL` to your deployed frontend URL and configure `VITE_API_URL` to your deployed backend API URL.
- Avoid leaving MongoDB Atlas Network Access at `0.0.0.0/0` longer than necessary. Restrict it where practical.
- Export/backup your MongoDB database periodically. Hosting providers do not guarantee indefinite free storage.

## Project structure
```text
My-Little-Space/
  backend/
    config/
    middleware/
    models/
    routes/
    server.js
    .env.example
  frontend/
    src/
      components/
      pages/
      api.js
      App.jsx
      App.css
      main.jsx
    index.html
    package.json
    .env.example
  .gitignore
  README.md
```
# 🌙 My Little Space

**Welcome to your little universe ✨**

My Little Space is a personal productivity and self-reflection web application designed to help users organize daily activities, track moods, manage goals, maintain a journal, and monitor study progress in one place.

## 🚀 Live Demo

[Visit My Little Space](https://my-little-space-puce.vercel.app/)

## ✨ Features

- **Daily To-Do List:** Create and manage daily tasks.
- **Mood Tracker:** Record and track daily moods.
- **Daily Goals:** Set goals and monitor completion.
- **Personal Journal:** Write and manage personal journal entries.
- **Study Space:** Record study sessions and track progress.
- **User Authentication:** Register and securely sign in.

## 🛠️ Technologies Used

**Frontend**
- React.js
- Vite
- HTML
- CSS
- JavaScript

**Backend**
- Node.js
- Express.js
- MongoDB Atlas
- JWT Authentication

## 🎨 Theme

Lavender Dream – a soft purple and lavender interface designed to create a calm and welcoming experience.

## 👩‍💻 Developer

Manju Priya

## 📌 Repository

[GitHub – My Little Space](https://github.com/Manjupriya427/My-Little-Space)
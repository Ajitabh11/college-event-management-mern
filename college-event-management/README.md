# College Event Management System (Beginner MERN MVP)

A simple starter project using React + Vite, Node.js + Express, and MongoDB.

## Features
- Student signup and login
- View events
- Register for an event
- Admin can create and delete events
- Basic role-based access (`student` / `admin`)

> This is an educational MVP, not a production-ready college deployment. Before real use, add email verification, password reset, stronger admin provisioning, rate limits, audit logs, backups, and HTTPS.

## Requirements
Install:
1. Node.js LTS (includes npm)
2. VS Code
3. Git (optional, for GitHub)
4. MongoDB Atlas account (cloud database) OR local MongoDB

## 1. Open project
Extract the ZIP. In VS Code: File -> Open Folder -> `college-event-management`.

Open two terminals in VS Code.

## 2. Configure backend
In terminal 1:
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and fill:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=make_a_long_random_secret_here
```

MongoDB Atlas quick setup:
- Create a free cluster.
- Create a database user with a password.
- In Network Access, allow your current IP.
- Click Connect -> Drivers -> Node.js and copy the connection string.
- Replace `<password>` with your database user's password.
- Use database name `college_events` in the URI, for example:
  `mongodb+srv://USERNAME:PASSWORD@cluster0.example.mongodb.net/college_events`

Never upload `.env` to GitHub.

Run backend:
```bash
npm run dev
```
You should see `MongoDB connected` and `Server running on port 5000`.

## 3. Run frontend
In terminal 2 (from the project root):
```bash
cd frontend
npm install
npm run dev
```
Open the local URL printed by Vite, usually `http://localhost:5173`.

## 4. Make the first admin
First create a normal account from the website. Then, in MongoDB Atlas:
- Open Browse Collections -> `college_events` -> `users`.
- Find your user document and change `role` from `student` to `admin`.
- Refresh/re-login. The admin event creation form will appear.

For a real deployment, admin roles must be assigned securely by an authorized administrator, not by users themselves.

## 5. How the connection works
React sends HTTP requests to Express routes using `fetch`.
Express checks the request and permissions, then Mongoose reads/writes MongoDB.
The backend returns JSON; React updates the page.

Example:
`React Register button -> POST /api/events/:id/register -> Express -> MongoDB Registration -> JSON response -> React message`

## 6. Git and GitHub (optional but recommended)
From the project root:
```bash
git init
git add .
git commit -m "Initial college event management project"
```
Create a new **private** repository on GitHub (do not add README/license because this folder already has files), then follow GitHub's instructions to connect it. Typical commands:
```bash
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/college-event-management.git
git push -u origin main
```
Replace the URL with your own repository URL. `.gitignore` prevents `.env` and `node_modules` from being uploaded.

To save later changes:
```bash
git add .
git commit -m "Describe your changes"
git push
```

## Common problems
- `npm is not recognized`: reinstall Node.js LTS, restart VS Code.
- MongoDB connection error: check URI, password, IP allowlist, and database user.
- Port 5000 in use: change `PORT` in `.env`.
- Frontend cannot reach backend: ensure backend is running on port 5000.
- `npm install` errors: check Node.js version and internet connection.

## Important
Do not share your MongoDB URI, database password, or JWT secret publicly. Keep `.env` private.

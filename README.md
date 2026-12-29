# AI-Powered Task & Productivity Manager

A full-stack app to manage daily tasks, track progress and break large tasks into smaller steps with AI.

**Live demo:** _[add URL after deployment](https://ai-powered-task-productivity-management-je6z.onrender.com/)_
**Organization:** [SyncSaS Technologies](contact@syncsas.com)

## Features
- Registration and login with JWT
- Create, view, update and delete tasks
- Priority, status, category and deadline, with overdue marking
- Title search, filtering by status, priority and category, and sorting
- Task counts and completion progress
- AI "Break into steps" with a checklist
- Loading, empty and error states; responsive layout

## Technologies
- **Frontend:** React 18, Vite, CSS
- **Backend:** Node.js, Express 5, Zod, Helmet, express-rate-limit
- **Database:** MongoDB Atlas, Mongoose
- **Auth:** JSON Web Tokens, bcryptjs
- **AI:** Google Gemini API, with a mock fallback

## Setup
Requires Node.js 20 or later and a MongoDB connection string.

```bash
# Terminal 1: backend
cd server
cp .env.example .env   # fill in the values
npm install
npm run dev

# Terminal 2: frontend
cd client
npm install
npm run dev
```

Open http://localhost:5173. Vite forwards `/api` requests to port 5000.

### Environment variables (`server/.env`)
| Name | Required | Purpose |
|---|---|---|
| `PORT` | No | API port (default 5000) |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Long random string used to sign tokens |
| `GEMINI_API_KEY` | No | Without it, sample steps are returned |
| `GEMINI_MODEL` | No | Default `gemini-3.5-flash-lite` |

## Database schema
One user has many tasks (`Task.user` references `User._id`).

**User:** `name`, `email` (unique), `passwordHash`, `createdAt`, `updatedAt`

**Task**
| Field | Type | Notes |
|---|---|---|
| `user` | ObjectId | Owner, indexed |
| `title` | String | Required |
| `description` | String | Default empty |
| `category` | String | Default `General` |
| `priority` | Number | 1 low, 2 medium, 3 high |
| `status` | String | `todo`, `in-progress`, `done` |
| `deadline` | Date | Nullable |
| `subtasks` | Array | `{ title, done }` |
| `createdAt`, `updatedAt` | Date | Automatic |

## API
Task and AI routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Body or query |
|---|---|---|
| POST | `/api/auth/register` | `name`, `email`, `password` (8 to 72 characters) |
| POST | `/api/auth/login` | `email`, `password` |
| GET | `/api/tasks` | `search`, `status`, `priority`, `category`, `sort`, `order` |
| GET | `/api/tasks/stats` | none |
| POST | `/api/tasks` | `title` (required) and other task fields |
| PATCH | `/api/tasks/:id` | `title` and other fields to change |
| DELETE | `/api/tasks/:id` | none |
| POST | `/api/ai/steps` | `title`, `description` |

`sort` accepts `createdAt`, `deadline`, `priority` or `title`; `order` accepts `asc` or `desc`.

Errors return `{ "message": "..." }` with status 400 (invalid input), 401 (not logged in or wrong password), 404 (not found), 409 (email taken), 429 (rate limit) or 500.

## Architecture
```
React (client) --> Express REST API (server) --> MongoDB
                              |
                              +--> Gemini API
```
```
client/src/  components/, api.js, App.jsx
server/src/  models/, routes/, middleware/, services/
```

## Technical decisions
- **Data isolation:** every task query is limited to the logged-in user.
- **Validation:** Zod checks request data and drops unknown fields.
- **Passwords:** stored only as bcrypt hashes and excluded from queries by default.
- **AI on the server:** the API key never reaches the browser. Calls time out after 15 seconds and fall back to sample steps.
- **Priority as a number:** sorts from low to high correctly.
- **Trade-off:** the token is kept in `localStorage` for simplicity. An `httpOnly` cookie would better protect it from injected scripts.

## AI tools and external APIs
- **Claude (Anthropic):** project planning, generation of the backend, frontend, styling and this documentation, and setup guidance
- **Google Gemini API:** task breakdown inside the app
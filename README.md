# CampusGenie 🎓
### *The AI-Native Student Operating System*

CampusGenie is a next-generation, mobile-first academic planner and study workspace. It helps students streamline homework schedules, extract details from worksheets using Gemini Vision OCR, manage personal notes, and study with an AI tutor.

---

## 🚀 Key Features

*   **📋 Kanban Workspace & Task Planner**
    *   Full-featured drag-and-drop assignment board categorized by stage (`To Do`, `In Progress`, `Completed`).
    *   Track assignments by priority, due date, estimated study hours, and sub-task checklists.
*   **📷 AI OCR Assignment Scanner**
    *   Powered by Google **Gemini 2.0 Flash Lite** Vision.
    *   Take a photo of a homework notice or handwritten sheet to automatically extract structural assignment parameters (Title, Subject, Description, Due Date, and Checklist sub-tasks).
    *   Built-in resiliency: features a 25-second promise timeout, regex-based heuristic parsing fallback, and strict normalization schemas to prevent server crashes.
*   **💬 Context-Sensitive AI Academic Assistant**
    *   Interactive chat interface designed for AMOLED viewports.
    *   Attach note references to the chat context to query notes directly.
    *   One-click shortcut pills (e.g. *"Summarize note"*, *"Create a revision quiz"*) to trigger targeted actions instantly.
    *   Uses OpenRouter (`gemini-2.0-flash-exp:free`) with automated fallback to Groq (`llama3-8b-8192`) in case of provider failure.
*   **📅 AI Study Scheduler**
    *   Distribute estimated hours for active assignments into focused study sessions.
    *   Enforces custom daily hour constraints to prevent burnout.
*   **🔐 Hardened Authentication System**
    *   JSON Web Token (JWT) auth with silent, automated cookie-based access token refresh.
    *   Axios interceptors manage refresh queues silently without page reload.

---

## 🛠 Tech Stack

### Frontend
*   **Core:** React.js (Vite), TailwindCSS, Framer Motion
*   **State Management:** Zustand (with storage persist middleware)
*   **Data Fetching:** TanStack React Query (v5)
*   **Routing:** React Router DOM (v6)

### Backend
*   **Core:** Node.js, Express.js
*   **Database:** MongoDB Atlas (Mongoose ODM)
*   **Logging:** Winston logger with automated daily rotation
*   **Security:** Helmet, HPP (HTTP Parameter Pollution protection), rate limiters, Mongo-sanitize, and XSS cleaning

---

## 📂 Project Structure

```text
├── backend/                  # Node.js + Express API
│   ├── src/
│   │   ├── config/           # Database, AI clients, Winston log config
│   │   ├── controllers/      # Route handler logic (Auth, OCR, Chat, Planner)
│   │   ├── middleware/       # Auth guards, multer upload limits, error handlers
│   │   ├── models/           # Mongoose schemas (User, Assignment, Note, Planner)
│   │   ├── routes/           # REST endpoints
│   │   ├── services/         # Gemini Vision OCR and planner logic
│   │   ├── utils/            # API response envelopes, safe JSON parser
│   │   └── app.js            # Express app factory
├── frontend/                 # React SPA (Vite)
│   ├── src/
│   │   ├── components/       # Common UI elements, loading spinners, protected route wrapper
│   │   ├── layouts/          # AMOLED topbar/sidebar navigation layouts
│   │   ├── pages/            # AI assistant, Kanban board, assignment scanner, notes pages
│   │   ├── services/         # Axios API service instances
│   │   └── store/            # Zustand global stores (authStore, uiStore)
```

---

## ⚡ Quick Start (Local Setup)

### Prerequisites
*   Node.js (>= 18.0.0)
*   npm (>= 9.0.0)
*   MongoDB instance (local or Atlas cluster)

### 1. Clone & Install Dependencies
Run the workspace installer from the project root:
```bash
npm run install:all
```
This automatically runs `npm install` in the root, `/backend`, and `/frontend` workspaces.

### 2. Configure Environment Variables
Create a `.env` file inside `/backend` following `.env.example`:
```ini
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/campusgenie

JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your_refresh_secret
JWT_REFRESH_EXPIRES_IN=30d

# Direct Gemini API Key
GEMINI_API_KEY=your_google_ai_studio_api_key

# OpenRouter Configuration (for Academic Chat)
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=google/gemini-2.0-flash-exp:free

# Groq Configuration (Fallback)
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama3-8b-8192
```

### 3. Start Development Servers
Run the dev task in the root directory:
```bash
npm run dev
```
This runs both servers concurrently:
*   **Frontend Client:** [http://localhost:5173/](http://localhost:5173/)
*   **Backend Server:** [http://localhost:5000/api/v1](http://localhost:5000/api/v1)

---

## 🔒 API Endpoints

### Authentication `/api/v1/auth`
*   `POST /register` — Register a new account.
*   `POST /login` — Log in and receive access token + refresh cookie.
*   `POST /refresh` — Silently refresh access token via HTTP-Only cookie.
*   `POST /logout` — Invalidate session and clear refresh cookies.
*   ``GET /me` — Get profile info of current logged-in user.

### OCR Scanner `/api/v1/ocr`
*   `POST /scan` — Upload assignment photo, extract structure using Gemini 2.0 Flash Lite.
*   `POST /extract` — Legacy OCR to extract plain text.
*   `POST /analyze` — Image analyzer categorizing topics.

### AI Chat `/api/v1/chat`
*   `POST /` — Send message to AI assistant (optionally attaching note context).
*   `GET /notes` — List saved study notes.
*   `POST /notes` — Create custom or pasted study notes.
*   `DELETE /notes/:id` — Delete note context.

---

## 🛡 System Hardening details
1.  **Failsafe Parser Fallback:** In [ocr.controller.js](file:///c:/Users/dell/Desktop/campusosnew/backend/src/controllers/ocr.controller.js), if Gemini returns malformed JSON structure, the system runs an advanced regex scanner to extract details manually and fills in missing schema fields with secure defaults.
2.  **Multimodal Timeout Guards:** OCR calls are wrapped in a 25-second promise wrapper. If the external API hangs, it automatically terminates and returns `Gemini could not read this image.` without blocking server workers.
3.  **Strict File Upload Validation:** Checks size (maximum 5MB) and media type (JPEG, JPG, PNG, WEBP) in the memory-buffer middleware, filtering out execution scripts and empty payloads.

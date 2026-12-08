# 📝 Secure To-Do List REST API

A secure, structured, and production-ready **To-Do List Backend API** built with **Node.js**, **Express**, and **MongoDB**. It features advanced authentication mechanisms, soft-delete trash management, and strict input sanitization.

---

## ✨ Key Features

- **🔐 Advanced Authentication & Security:**
  - Dual-token system (**Access Token** & **Refresh Token**) stored in `httpOnly` secure cookies.
  - **Refresh Token Reuse Detection** to automatically revoke compromised sessions.
  - **Timing Attack Protection** during login using dummy hash comparison.
  - Strict ownership validation (**IDOR Protection**) ensuring users can only access or modify their own tasks.

- **🗂️ Full Task Lifecycle & Trash Management:**
  - Create, read, and complete tasks.
  - **Soft Delete** (move tasks to trash) and **Restore** from trash.
  - **Permanent Delete** with automatic task counter updates.
  - Unicode-aware input sanitization supporting both Arabic and English characters.

---

## 🛠️ Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB & Mongoose
- **Authentication:** JSON Web Tokens (JWT) & Bcrypt.js

---

## 📡 API Endpoints

### 1. Authentication Routes (`/api/auth`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/register` | Register a new user account |
| `POST` | `/login` | Authenticate user and set HTTP-only cookies |
| `POST` | `/refresh` | Refresh expired access token securely |
| `POST` | `/logout` | Clear cookies and invalidate refresh token |

### 2. Tasks Routes (`/api/tasks`) *(Protected)*

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Retrieve all active and trashed user tasks |
| `POST` | `/` | Create a new task |
| `PATCH` | `/:todoId/complete` | Mark a specific task as completed |
| `PATCH` | `/:todoId` | Soft delete (move task to trash) |
| `PATCH` | `/:todoId/restore` | Restore a task from trash |
| `DELETE` | `/:todoId` | Permanently delete a task |

---

## ⚙️ Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com
   cd todoList
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create a `.env` file in the root directory (or copy `.env.example`) and add the following variables:
   ```env
   PORT=3000
   DB_URL=your_mongodb_connection_string
   accessKey=your_access_token_secret
   refreshKey=your_refresh_token_secret
   DUMMY_PASS=\$2a\$10\$abcdefghijklmnopqrstuvABCDEFGHIJKLMNOPQRSTUVWXYZ01234
   NODE_ENV=development
   ```

4. **Run the server:**
   ```bash
   npm run app
   ```

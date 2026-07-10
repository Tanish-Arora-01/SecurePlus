# Secure+ — AI-Powered Privacy Protection System

> Upload document images, select sensitive fields to protect, and download privacy-ready versions with PII automatically redacted.

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)

---

## Architecture

```mermaid
graph LR
    subgraph Frontend["Frontend (React + Vite)"]
        A[Home Page] --> B[Auth Pages]
        B --> C[Dashboard]
        C --> D[Select PII Fields]
        D --> E[Result Page]
    end

    subgraph Backend["Backend (Express + MongoDB)"]
        F[Auth Routes<br>/auth/register, /auth/login]
        G[API Routes<br>/api/upload, /api/images]
        H[(MongoDB Atlas)]
        I[Cloudinary CDN]
    end

    subgraph ML["ML API (FastAPI + Python)"]
        J[OCR Engine<br>Pytesseract]
        K[PII Detection<br>Regex + Keyword]
        L[Smart Erase<br>Background Fill]
    end

    C -->|"Upload image<br>(Bearer JWT)"| G
    G -->|"Store image"| I
    G -->|"Save metadata"| H
    G -->|"Process"| J
    J --> K --> L
    L -->|"Redacted image"| E

    B -->|"JWT Auth"| F
    F -->|"User data"| H

    style Frontend fill:#1e1b4b,stroke:#6366f1,color:#e0e7ff
    style Backend fill:#0c1222,stroke:#3b82f6,color:#bfdbfe
    style ML fill:#0f1419,stroke:#10b981,color:#a7f3d0
```

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 19, Vite, React Router v7, Framer Motion, OGL (WebGL) | SPA with animations & aurora shader background |
| **Backend** | Express.js, Mongoose, JWT, Multer, Cloudinary | REST API, auth, file uploads, image CDN |
| **ML API** | FastAPI, OpenCV, Pytesseract, boto3 | OCR, PII detection, smart erase |
| **Database** | MongoDB Atlas | User accounts, image metadata |
| **Storage** | Cloudinary (images), AWS S3 (ML input) | Image CDN and processing pipeline |
| **Security** | Helmet, express-rate-limit, bcryptjs, Zod | Headers, rate limiting, password hashing, input validation |

## Features

- 🔐 **JWT Authentication** — Register/login with bcrypt password hashing
- 🛡️ **PII Field Selection** — Choose from 12+ sensitive field types (Aadhaar, PAN, email, phone, etc.)
- 🤖 **OCR-Based Detection** — Pytesseract extracts text, regex/keyword patterns identify PII
- 🪄 **Smart Erase** — Replaces detected text with sampled background color (not blur)
- 📤 **Cloud Upload** — Images stored on Cloudinary CDN
- 🎨 **WebGL Aurora Background** — Custom GLSL shader using OGL
- 🔒 **Per-User Data Isolation** — Each user only sees their own documents
- ⚡ **Rate Limiting** — Protection against brute-force attacks
- ✅ **Input Validation** — Zod schema validation on all API inputs

## Project Structure

```
SecurePlus/
├── Frontend/                   # React SPA (Vite)
│   ├── src/
│   │   ├── components/         # Navbar, Aurora, ProfileCard, ProtectedRoute
│   │   ├── context/            # AuthContext (JWT + user state)
│   │   ├── pages/              # Home, Login, Register, Dashboard, SelectSecurity, Result
│   │   ├── assets/             # SVG illustrations
│   │   ├── lib/                # Utility functions
│   │   ├── App.jsx             # Router + AuthProvider + route guards
│   │   └── main.jsx            # React entry point
│   ├── package.json
│   └── vite.config.js
│
├── backend/                    # Express API server
│   ├── config/                 # Cloudinary, Multer config
│   ├── middleware/             # JWT auth, Zod validators, error handler
│   ├── models/                 # Mongoose schemas (User, UserData)
│   ├── routes/                 # Auth routes, API routes
│   ├── server.js               # Express entry + security middleware
│   ├── .env.example            # Environment variable template
│   └── package.json
│
├── ModelApi/                   # Python ML service (FastAPI)
│   ├── index.py                # OCR + PII detection + smart erase
│   ├── requirements.txt
│   └── vercel.json             # Vercel deployment config
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **Python** ≥ 3.9
- **MongoDB Atlas** account (or local MongoDB)
- **Cloudinary** account

### 1. Clone the repository

```bash
git clone https://github.com/your-username/SecurePlus.git
cd SecurePlus
```

### 2. Backend setup

```bash
cd backend
cp .env.example .env
# Edit .env with your real credentials (MongoDB URI, Cloudinary keys, JWT secret)
npm install
npm run dev          # Starts on http://localhost:5000
```

### 3. Frontend setup

```bash
cd Frontend
npm install
npm run dev          # Starts on http://localhost:5173
```

### 4. ML API setup (optional)

```bash
cd ModelApi
python -m venv venv
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn index:app --reload --port 8000
```

## API Endpoints

### Authentication

| Method | Endpoint | Auth | Description |
|--------|---------|------|-------------|
| `POST` | `/auth/register` | No | Register new user (username, email, password) |
| `POST` | `/auth/login` | No | Login, returns JWT token + user info |

### Image Processing

| Method | Endpoint | Auth | Description |
|--------|---------|------|-------------|
| `GET` | `/api/profile` | Bearer JWT | Get current user profile |
| `POST` | `/api/upload` | Bearer JWT | Upload image to Cloudinary |
| `GET` | `/api/images` | Bearer JWT | Get authenticated user's images |

### ML API

| Method | Endpoint | Description |
|--------|---------|-------------|
| `POST` | `/blur` | Process image from S3, erase selected PII fields |

### Health

| Method | Endpoint | Description |
|--------|---------|-------------|
| `GET` | `/health` | Backend health check |

## Environment Variables

### Backend (`.env`)

| Variable | Description | Example |
|----------|------------|---------|
| `MONGO_URI` | MongoDB Atlas connection string | `mongodb+srv://...` |
| `PORT` | Server port | `5000` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | `your_cloud_name` |
| `CLOUDINARY_API_KEY` | Cloudinary API key | `123456789` |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | `your_secret` |
| `JWT_SECRET` | JWT signing secret (min 32 chars) | `your_random_secret` |
| `FRONTEND_URL` | Frontend URL for CORS | `http://localhost:5173` |

### Frontend (`.env`)

| Variable | Description | Example |
|----------|------------|---------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000` |

## Security

- Passwords hashed with **bcryptjs** (10 salt rounds)
- JWT tokens with 1-day expiry
- **Helmet** security headers (CSP, HSTS, X-Frame-Options, etc.)
- **Rate limiting**: 100 req/15min global, 10 req/15min on auth routes
- **CORS** restricted to configured frontend origin
- **Zod** input validation on all request bodies
- Per-user data isolation (users can only access their own documents)
- File upload restricted to images, max 5 MB

## License

ISC

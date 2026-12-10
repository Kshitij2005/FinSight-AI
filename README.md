# FinSight AI — Full-Stack Personal Finance & Analytics Platform

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel)](https://fin-sight-ai-tan.vercel.app)
[![API Status](https://img.shields.io/badge/API-Render-46E3B7?style=for-the-badge&logo=render&logoColor=black)](https://finsight-ai-backend-86qf.onrender.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)

**FinSight AI** is a full-stack personal finance management and visual analytics platform built with React 19, TypeScript, Express, and MongoDB. It enables users to track cash flow, set category budgets, visualize spending trends in real time, and uncover automated savings insights.

---

## Live Deployment & Demo Access

* **Frontend Application:** [https://fin-sight-ai-tan.vercel.app](https://fin-sight-ai-tan.vercel.app)
* **Backend REST API:** [https://finsight-ai-backend-86qf.onrender.com/api](https://finsight-ai-backend-86qf.onrender.com/api)
* **Seeded Demo Account:**
  * **Email:** `demo@finsight.ai`
  * **Password:** `Demo@1234`

> **Note:** The backend runs on Render's free tier and may take ~30–45 seconds to wake up on the initial login request after inactivity.

---

## Core Features

* **Authentication & Profile Management:** Secure JWT-based registration, login, and protected routes with `bcryptjs` password hashing and Zod payload validation.
* **Interactive Financial Dashboard:** Real-time KPI cards, income vs. expense comparisons, savings rate tracking, and interactive Recharts visualizations.
* **Transaction Ledger:** Full CRUD transaction management with category tagging, date filtering, and cash-flow classification.
* **Category Budgets & Alerts:** Monthly category spending limits with live progress indicators and threshold tracking.
* **Reports & Financial Insights:** Automated spending breakdowns, top expense drivers, and surplus optimization insights.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Framer Motion, React Hook Form, Zod, Axios, Lucide Icons |
| **Backend** | Node.js, Express, TypeScript, Mongoose, JSON Web Tokens (JWT), bcryptjs, Zod, CORS |
| **Database** | MongoDB Atlas |
| **Deployment** | Vercel (Frontend), Render (Backend Web Service) |

---

## API Endpoints

| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/auth/register` | Register a new user account | No |
| `POST` | `/api/auth/login` | Authenticate user and issue JWT | No |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | Yes |
| `GET` | `/api/transactions` | List user transactions | Yes |
| `POST` | `/api/transactions` | Create a new transaction | Yes |
| `GET` | `/api/budgets` | Retrieve monthly category budgets | Yes |
| `POST` | `/api/budgets` | Create or update a category budget | Yes |
| `GET` | `/api/analytics` | Fetch aggregated financial analytics | Yes |

---

## Local Setup & Installation

```bash
# 1. Clone repository
git clone [https://github.com/Kshitij2005/FinSight-AI.git](https://github.com/Kshitij2005/FinSight-AI.git)
cd FinSight-AI

# 2. Setup & run backend
cd server && npm install
cp .env.example .env   # Add MONGODB_URI, JWT_SECRET, GEMINI_API_KEY
npx tsx src/seed.ts    # Optional: seed demo@finsight.ai / Demo@1234
npm run dev

# 3. Setup & run frontend (in a new terminal)
cd client && npm install
cp .env.example .env   # Set VITE_API_URL=http://localhost:8000/api
npm run dev
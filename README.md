<div align="center">

# 💸 Expense Splitter

**Keep track of who owes whom, on vacation, on a night out, or anywhere in between.**

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![No AI Challenge](https://img.shields.io/badge/Built%20for-No%20AI%20Challenge-ff6b6b)

</div>

---

## 📖 About

**Expense Splitter** is part of my **No AI Challenge**, a personal challenge to practice and sharpen my full-stack development skills by writing the code myself, and to grow my portfolio along the way.

The idea itself isn't new. Expense-splitting services already exist to help groups track shared costs and settle up afterwards. Building one myself is a way to tackle a real, familiar problem from end to end:

- ⚛️ A **well-structured React frontend**
- 🛡️ A **type-safe backend** written in TypeScript
- 🗄️ A **relational database** (PostgreSQL)

## 🧭 The Journey

The project started out as **frontend practice**. The goal was to improve my component logic and render fast, optimized UI elements.

Later on, I added a **backend** to see how the client and server sides of an application talk to each other through a custom **REST API** that I built myself. Connecting the two showed me what happens under the hood of almost every modern web application.

## 🛠️ Tech Stack

| Layer        | Technology                     | Why                                                                                                                                              |
| ------------ | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Frontend** | React + TypeScript (Vite)      | Fast, organized and component-driven user interfaces.                                                                                           |
| **Backend**  | Node.js + Express              | Minimal and unopinionated. I have to build the logic myself, which teaches me how the web works in depth, compared to a batteries-included framework. |
| **Database** | PostgreSQL                     | A reliable relational database with proper constraints and relationships.                                                                       |
| **Shared**   | `@expense-splitter/shared`     | Types and helpers shared between the client and the server.                                                                                     |

## 🎯 The Challenge

The core rule: **implement as much of the logic as possible by hand**, including:

- 🔐 User authentication
- 💾 Storing and fetching data
- 🔄 A correct and efficient program flow between the client, the API and the database

## 📁 Project Structure

```
Expense-Splitter/
├── client/            # React + Vite frontend
│   └── src/
│       ├── components/
│       └── pages/
├── server/            # Express API
│   └── src/
│       ├── db/        # PostgreSQL connection & queries
│       ├── routes/    # API routes
│       └── services/  # Business logic
├── packages/
│   └── shared/        # Shared types & helpers
└── schema.sql         # Database schema
```

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v20+)
- [PostgreSQL](https://www.postgresql.org/)

### Installation

```bash
# Clone the repository
git clone https://github.com/DinosDevv/Expense-Splitter.git
cd Expense-Splitter

# Install dependencies for all workspaces
npm install
```

### Database setup

Create a `.env` file inside `server/`:

```env
DATABASE_URL=postgres://user:password@localhost:5432/expense_splitter
```

Then create the tables:

```bash
psql "$DATABASE_URL" -f schema.sql
```

### Run the app

```bash
# Start the API (http://localhost:3000)
cd server
npm run dev

# In another terminal, start the frontend
cd client
npm run dev
```

The Vite dev server proxies `/api` requests to the backend automatically.

## 🗺️ Roadmap

- [x] Frontend components & pages
- [x] Express REST API
- [x] PostgreSQL integration
- [ ] User authentication
- [ ] More improvements coming soon...

---

<div align="center">

Made with ☕ by [DinosDevv](https://github.com/DinosDevv)

</div>

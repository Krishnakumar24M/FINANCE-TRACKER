# 💰 Personal Finance Tracker & Investment Analytics Engine

A production-ready, full-stack personal finance and wealth management web application built with **Node.js**, **Express**, **PostgreSQL**, **HTML5/CSS3**, and **Chart.js**. It empowers users to monitor real-time cash flow, log categorized expenses, simulate compound wealth accumulation via RD/FD calculators, and visualize financial health through an interactive financial dashboard.

---

## 📑 Table of Contents
1. [Key Features](#-key-features)
2. [Tech Stack & System Architecture](#-tech-stack--system-architecture)
3. [Frontend Innovation (Chart.js Visualization)](#-frontend-innovation-chartjs-visualization)
4. [Database Schema & Relational Design](#-database-schema--relational-design)
5. [Setup & Installation Instructions](#-setup--installation-instructions)
6. [Exhaustive API Endpoint Documentation](#-exhaustive-api-endpoint-documentation)
7. [Project Directory Structure](#-project-directory-structure)
8. [Security & Optimization Practices](#-security--optimization-practices)
9. [Troubleshooting & FAQ](#-troubleshooting--faq)

---

## ✨ Key Features

- **🔐 Robust Authentication & Session Handling**:
  - Encrypted registration and login backed by `bcryptjs` (salt factor 10).
  - Secure stateless JWT (JSON Web Tokens) with 24-hour expiration.
  - Client-side `SessionManager` guard restricting access to authorized users.

- **💳 Categorized Expense Management**:
  - Real-time logging of expenses with dates, categories, and amounts.
  - Interactive monthly filtering with instant UI recalculation.
  - Confirmation modals for deletion and instant balance updates.

- **🏦 Investment Portfolio Tracking (RD & FD)**:
  - Supports Fixed Deposits (FD) with quarterly compounding returns.
  - Supports Recurring Deposits (RD) with cumulative monthly compounding calculations.
  - Real-time tracking of Total Invested Capital vs Projected Maturity Wealth.

- **📈 Visual Financial Dashboard (Frontend Innovation)**:
  - **Expense Category Pie Chart**: Visual breakdown of expenditures with percentage calculations.
  - **Investment Growth Bar Graph**: Dual-bar comparison of Principal Invested vs Expected Maturity Value.
  - **Annual Cash Flow Trend Bar Chart**: Side-by-side comparison of Monthly Income vs Expenses.
  - User-configurable monthly salary with real-time balance calculations.

- **📄 Financial Reports & Analytics**:
  - Dynamic monthly ledger breakdowns and transaction logs.
  - Net savings and cash flow summaries.

---

## 🛠️ Tech Stack & System Architecture

### 1. Technology Breakdown

| Layer | Technologies Used | Purpose / Implementation |
|---|---|---|
| **Frontend UI / Presentation** | HTML5, Semantic Elements | Accessible structures, responsive form controls, clean DOM hierarchy |
| **Styling & Design System** | Vanilla CSS3, Flexbox, Grid | Modern glassmorphic cards, responsive breakpoints, smooth micro-interactions |
| **Client-Side Logic** | Vanilla JavaScript (ES6+) | Event-driven UI updates, FormValidator, Toast notifications, SessionManager |
| **Frontend Framework / Lib** | **Chart.js 4.4.0 (UMD)** | Canvas-rendered interactive Pie Charts and multi-dataset Bar Graphs |
| **HTTP Communication** | JavaScript Fetch API | Asynchronous AJAX JSON data interchange with backend REST endpoints |
| **Backend API Runtime** | Node.js (v16+) | Non-blocking asynchronous I/O server runtime |
| **Web Server Framework** | Express.js 4.18 | Routing, RESTful controllers, CORS middleware, JSON body parsing |
| **Authentication & Tokens** | `bcryptjs` & `jsonwebtoken` | Cryptographic password hashing and verified JWT bearer session lifecycle |
| **Database Management** | **PostgreSQL** (`pg` Pool) | Relational database schema with connection pooling, foreign keys, & cascades |
| **Fallback / Local Storage** | SQLite3 (`sqlite3`) / localStorage | Auxiliary persistence and client-side credential/preference caching |

---

### 2. Architectural Data Flow Diagram

```
+-----------------------------------------------------------------------------------+
|                                 CLIENT TIER                                       |
|  +--------------------+    +--------------------+    +-------------------------+  |
|  |  HTML5 & CSS3 UI   |    |  Vanilla JS Logic  |    |  Chart.js 4.x Engine    |  |
|  |  Responsive Layout |<-->|  SessionManager    |<-->|  - Category Pie Chart   |  |
|  |  & Dynamic Modals  |    |  FormValidator     |    |  - Investment Bar Graph |  |
|  +--------------------+    +--------------------+    |  - Income/Expense Trend |  |
|                                      |               +-------------------------+  |
|                                      | Asynchronous Fetch (JSON)                  |
+--------------------------------------|--------------------------------------------+
                                       v
+-----------------------------------------------------------------------------------+
|                             APPLICATION / SERVER TIER                             |
|  Node.js + Express.js Web Application Server (Port 5001)                           |
|  +-----------------------------------------------------------------------------+  |
|  | Middleware: express.json(), cors(), express.static()                        |  |
|  +-----------------------------------------------------------------------------+  |
|  | REST Routing Controllers:                                                   |  |
|  |   - /api/auth/*        (Register, Login, Password Hashing, JWT Sign)        |  |
|  |   - /api/expenses/*    (CRUD Expenses, Aggregations, Monthly Filters)       |  |
|  |   - /api/investments/* (RD & FD Asset Logging, Maturity Engine)             |  |
|  |   - /api/dashboard/*   (Aggregated Summaries & Metrics)                     |  |
|  +-----------------------------------------------------------------------------+  |
|                                      |                                            |
|                                      | Connection Pooling via 'pg'                |
+--------------------------------------|--------------------------------------------+
                                       v
+-----------------------------------------------------------------------------------+
|                              DATABASE PERSISTENCE                                 |
|  PostgreSQL Database: `finance_tracker`                                           |
|  +---------------------+   +-----------------------+   +-----------------------+  |
|  |    users Table      |   |    expenses Table     |   |   investments Table   |  |
|  |  - id (PK, SERIAL)  |   |  - id (PK, SERIAL)    |   |  - id (PK, SERIAL)    |  |
|  |  - username (UQ)    |<--|  - user_id (FK)       |<--|  - user_id (FK)       |  |
|  |  - email (UQ)       |   |  - amount, category   |   |  - type, principal    |  |
|  |  - password_hash    |   |  - date, created_at   |   |  - rate, tenure, date |  |
|  +---------------------+   +-----------------------+   +-----------------------+  |
+-----------------------------------------------------------------------------------+
```

---

## 🚀 Frontend Innovation (Chart.js Visualization)

The dashboard elevates basic forms into a **visual financial command center** through cutting-edge JavaScript features using **Chart.js**:

1. **Pie Chart for Expense Categories (`#categoryChart`)**:
   - Aggregates user transactions across categories (`Food`, `Rent`, `Utilities`, `Entertainment`, `Health`, etc.).
   - Employs a custom palette (`#6366f1`, `#ec4899`, `#10b981`, `#f59e0b`, `#8b5cf6`, `#06b6d4`, `#f43f5e`).
   - Enhanced tooltips that dynamically calculate both the formatted Indian Rupee amount (`₹`) and the **exact percentage share** of total spending.
   - Interactive month selector for instant slicing.
   - Graceful zero-state fallback card guiding the user to record their first expense.

2. **Bar Graph for Investment Growth & Maturity (`#investmentGrowthChart`)**:
   - Solves the complexity of compound interest visualization for retail investors.
   - Models quarterly compounding for **Fixed Deposits (FD)**:
     $$\text{Maturity} = P \times \left(1 + \frac{r}{4}\right)^{4t}$$
   - Models monthly series compounding for **Recurring Deposits (RD)**:
     $$\text{Maturity} = \sum_{i=1}^{12t} P \times \left(1 + \frac{r}{4}\right)^{4 \times \frac{12t - i + 1}{12}}$$
   - Renders grouped bars comparing **Principal Invested** (Blue `#3b82f6`) versus **Projected Maturity Value** (Emerald `#10b981`).
   - Tooltip displays the net profit and percentage ROI.

3. **Annual Cash Flow Trend Graph (`#incomeExpenseChart`)**:
   - 12-month timeline comparing customized monthly income versus real recorded expenditures.
   - Prevents memory leaks by explicitly invoking `.destroy()` on previous chart instances prior to rendering new dataset frames.

---

## 🗄️ Database Schema & Relational Design

The application uses **PostgreSQL** with strict foreign key constraints and `ON DELETE CASCADE` rules:

```sql
-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Investments Ledger (RD / FD Assets)
CREATE TABLE IF NOT EXISTS investments (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    type VARCHAR(50) NOT NULL,            -- 'RD' or 'FD'
    principal NUMERIC(12, 2) NOT NULL,    -- Monthly deposit for RD or Lump-sum for FD
    rate NUMERIC(5, 2) NOT NULL,          -- Annual interest rate percentage (e.g. 7.50)
    tenure INTEGER NOT NULL,              -- Tenure duration in years
    date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Expenses Ledger
CREATE TABLE IF NOT EXISTS expenses (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    title VARCHAR(100) NOT NULL,
    amount NUMERIC(12, 2) NOT NULL,
    category VARCHAR(50) NOT NULL,
    date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

---

## ⚙️ Setup & Installation Instructions

### Prerequisites
- **Node.js**: Version 16.x or newer installed ([Download Node.js](https://nodejs.org/))
- **npm**: Version 8.x or higher (packaged with Node.js)
- **PostgreSQL**: PostgreSQL 13+ installed and running locally on port `5432` (or pgAdmin)

---

### Step 1: Open Project Terminal
Navigate into the project root directory:
```bash
cd /Users/krishnakumarm/PROJECT/finance
```

---

### Step 2: Configure Environment Variables
Create or verify your `.env` configuration file in the project root:
```env
PORT=5001
JWT_SECRET=super_secret_financial_tracker_key_123
PGUSER=postgres
PGHOST=localhost
PGDATABASE=finance_tracker
PGPASSWORD=Kitchu2006
PGPORT=5432
```

> **Note**: In PostgreSQL (via pgAdmin or `psql`), ensure the database `finance_tracker` exists:
> ```sql
> CREATE DATABASE finance_tracker;
> ```
> Tables will be automatically initialized when `server.js` boots.

---

### Step 3: Install Dependencies
Install all required Node.js backend packages:
```bash
npm install
```

Installed packages include:
- `express`: Core REST web framework
- `pg`: High-performance PostgreSQL connection pool client
- `bcryptjs`: Password encryption
- `jsonwebtoken`: JWT authentication tokens
- `cors`: Cross-Origin Resource Sharing
- `dotenv`: Environment variable loader

---

### Step 4: Launch the Application Server
Run the Node.js server:
```bash
node server.js
```

Or for development with automatic reload on changes:
```bash
npm run dev
```

Upon successful startup, the terminal will display:
```
✅ PostgreSQL database connected successfully via pgAdmin.
📊 Users schema architecture validated.
📈 Investments schema architecture validated.
💰 Expenses schema architecture validated.
🚀 Server listening smoothly on port 5001
```

---

### Step 5: Access the Dashboard in Browser
Open your web browser and navigate to:
```
http://localhost:5001/login.html
```
*(Or `http://localhost:5001/register.html` to register a new account).*

---

## 📡 Exhaustive API Endpoint Documentation

All endpoints interact via JSON payloads. Standard base URL: `http://localhost:5001`

### 1. Authentication Endpoints

#### `POST /api/auth/register`
Creates a new user profile with encrypted password storage.

- **Request Body**:
  ```json
  {
    "username": "kitchu",
    "email": "kitchu@example.com",
    "password": "SecretPassword123"
  }
  ```
- **Responses**:
  - `201 Created`:
    ```json
    {
      "message": "User registered successfully!",
      "user": {
        "id": 1,
        "username": "kitchu",
        "email": "kitchu@example.com"
      }
    }
    ```
  - `400 Bad Request`: Missing fields or `Username or Email already registered`.

---

#### `POST /api/auth/login`
Authenticates user credentials and returns a signed JWT bearer token.

- **Request Body**:
  ```json
  {
    "email": "kitchu@example.com",
    "password": "SecretPassword123"
  }
  ```
- **Responses**:
  - `200 OK`:
    ```json
    {
      "message": "Login successful!",
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": 1,
        "username": "kitchu",
        "email": "kitchu@example.com"
      }
    }
    ```
  - `400 Bad Request`: `Invalid Email or Password`.

---

### 2. Expense Tracking Endpoints

#### `GET /api/expenses/:userId`
Retrieves all recorded expenses for a user sorted by date descending.

- **URL Parameters**: `userId` (Integer, required)
- **Responses**:
  - `200 OK`:
    ```json
    [
      {
        "id": 12,
        "user_id": 1,
        "title": "Grocery Shopping",
        "amount": "3450.00",
        "category": "Food",
        "date": "2026-10-25",
        "created_at": "2026-10-25T14:32:00.000Z"
      }
    ]
    ```

---

#### `POST /api/expenses`
Records a new expenditure entry.

- **Request Body**:
  ```json
  {
    "userId": 1,
    "title": "Electric Bill",
    "amount": 2100.00,
    "category": "Utilities",
    "date": "2026-10-26"
  }
  ```
- **Responses**:
  - `201 Created`: Returns the newly inserted expense object.
  - `400 Bad Request`: Missing required expense fields.

---

#### `DELETE /api/expenses/:id`
Deletes a specific expense record.

- **URL Parameters**: `id` (Integer, primary key of expense)
- **Responses**:
  - `200 OK`:
    ```json
    { "message": "Expense record successfully removed." }
    ```

---

### 3. Investment Management Endpoints

#### `GET /api/investments/:userId`
Fetches all Recurring Deposit (RD) and Fixed Deposit (FD) assets for a user.

- **URL Parameters**: `userId` (Integer, required)
- **Responses**:
  - `200 OK`:
    ```json
    [
      {
        "id": 5,
        "user_id": 1,
        "type": "FD",
        "principal": "50000.00",
        "rate": "7.50",
        "tenure": 3,
        "date": "2026-01-15",
        "created_at": "2026-01-15T10:00:00.000Z"
      }
    ]
    ```

---

#### `POST /api/investments`
Creates a new investment asset entry.

- **Request Body**:
  ```json
  {
    "userId": 1,
    "type": "RD",
    "principal": 5000.00,
    "rate": 7.10,
    "tenure": 2,
    "date": "2026-10-01"
  }
  ```
- **Responses**:
  - `201 Created`: Returns the newly inserted investment record.
  - `400 Bad Request`: Missing investment fields.

---

#### `DELETE /api/investments/:id`
Removes an investment asset row from the database.

- **URL Parameters**: `id` (Integer, primary key of investment)
- **Responses**:
  - `200 OK`:
    ```json
    { "message": "Asset entry dropped successfully." }
    ```

---

### 4. Aggregated Dashboard Summary Endpoint

#### `GET /api/dashboard/summary/:userId`
Returns aggregated portfolio assets and total sum of expenses for fast metric card hydration.

- **URL Parameters**: `userId` (Integer, required)
- **Responses**:
  - `200 OK`:
    ```json
    {
      "investments": [
        {
          "type": "FD",
          "principal": "100000.00",
          "rate": "7.50",
          "tenure": 5
        }
      ],
      "totalExpenses": 14250.00
    }
    ```

---

## 📁 Project Directory Structure

```
finance/
├── server.js                   # Express server, PostgreSQL connection pool, and REST endpoints
├── package.json               # Node.js dependencies & run scripts
├── .env                       # Environment configuration (Port, JWT Secret, PG credentials)
├── .gitignore                 # Files excluded from git tracking
│
├── Frontend HTML Views:
│   ├── index.html             # Landing portal page
│   ├── login.html             # User login view
│   ├── register.html          # New account registration view
│   ├── dashboard.html         # Main visual analytics dashboard (Chart.js charts)
│   ├── expenses.html          # Expense logging, table ledger & monthly filters
│   ├── rd and fd.html         # Interactive RD/FD return calculator simulator
│   ├── rd and fd personal.html# Personal investment asset portfolio ledger
│   └── reports.html           # Comprehensive financial reports & statements
│
├── Frontend JavaScript Logic:
│   ├── utils.js               # Shared Toast notifications, SessionManager, & FormValidator
│   ├── dashboard.js           # Chart.js instances, category pie chart, investment growth graph
│   ├── expenses.js            # Expense submission, deletion, and monthly table rendering
│   ├── login.js               # Form authentication handler & JWT storage
│   ├── register.js            # Form validation and account creation handler
│   ├── rd and fd.js           # Return estimation calculators
│   ├── rd and fd personal.js  # Investment ledger rendering & compound growth calculator
│   └── reports.js             # Financial summary aggregator
│
├── Stylesheets:
│   ├── styles.css             # Global color tokens, typography & button styles
│   ├── dashboard.css          # Metric card layouts & responsive grid rules
│   ├── expenses.css           # Table views, filter tags & modal designs
│   ├── login.css              # Authentication form cards & glassmorphism
│   ├── register.css           # Registration form styling
│   ├── rd and fd.css          # Calculator input styles & result grids
│   └── reports.css            # Statement ledger table styles
│
└── Assets & Media:
    ├── login.webp             # App favicon & branding icon
    ├── backlogin.jpg          # Background visual texture
    └── dashboardlogin.jpg     # Card illustrations
```

---

## 🔒 Security & Optimization Practices

1. **Password Encryption**: Never stores raw passwords; uses `bcryptjs` one-way hashing with salt rounds.
2. **SQL Injection Protection**: Dynamically maps parameter placeholders to PostgreSQL positional variables (`$1`, `$2`, etc.), preventing SQL injection attacks.
3. **Session Guards**: Client-side `SessionManager.requireAuth()` intercepts unauthorized route navigation.
4. **Memory Leak Mitigation**: Calls `Chart.destroy()` prior to recreating canvas instances when switching filters or auto-refreshing data.
5. **Debounce & Input Sanitization**: Form inputs debounce validation events to prevent excessive execution and sanitize numerical inputs.

---

## ❓ Troubleshooting & FAQ

- **Port Conflict (Port 5001 in use)**:
  ```bash
  lsof -i :5001
  kill -9 <PID>
  ```
  Or change `PORT=5002` in `.env`.

- **PostgreSQL Authentication Error**:
  Verify PostgreSQL is active:
  ```bash
  brew services list  # on macOS
  ```
  Ensure password and database name in `.env` match your local PostgreSQL configuration.

- **Chart Canvas Not Showing**:
  Open browser Developer Tools (`F12` -> Console). Confirm that `Chart.js` is loaded from CDN and that the user has recorded at least one expense or investment.

---

**Personal Finance Tracker** — *Built with passion for modern, intuitive financial management.*

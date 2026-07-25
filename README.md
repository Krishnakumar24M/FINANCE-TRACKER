# 💰 Personal Finance Tracker

A comprehensive web-based personal finance tracking application built with Node.js, Express, SQLite, and vanilla JavaScript. Manage your expenses, track investments, and gain financial insights with beautiful interactive charts.

## ✨ Features

### 🔐 Authentication
- User registration and secure login with bcrypt password hashing
- JWT-based session management
- Automatic session timeout and redirect
- Secure password visibility toggle

### 💳 Expense Tracking
- Log and categorize daily expenses
- Real-time expense filtering by month
- View expense history with category tags
- Delete expenses with confirmation
- Real-time total calculations
- Interactive category color coding

### 📈 Dashboard Analytics
- Real-time financial overview
- Visual expense breakdown by category (Pie Chart)
- Income vs Expense monthly analysis (Bar Chart)
- Customizable monthly salary tracking
- Monthly filtering for detailed analysis
- Auto-refresh every 30 seconds

### 🏦 Investment Management
- Track RD (Recurring Deposits) and FD (Fixed Deposits)
- Portfolio management with interest calculations
- Investment timeline tracking

### 📊 Reports
- Financial reports and analytics
- Transaction history
- Investment summaries

### 🎨 User Experience
- Modern, responsive design with gradient backgrounds
- Toast notifications for user feedback
- Real-time form validation
- Loading states and spinners
- Smooth animations and transitions
- Mobile-friendly interface

## 🛠️ Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **SQLite3** - Local database
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT authentication
- **dotenv** - Environment configuration

### Frontend
- **HTML5** - Markup
- **CSS3** - Styling with animations
- **Vanilla JavaScript** - No frameworks required
- **Chart.js** - Interactive charts and graphs
- **Fetch API** - HTTP client

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)
- Modern web browser (Chrome, Firefox, Safari, Edge)

## 🚀 Installation

### 1. Clone or Download the Repository
```bash
cd /path/to/finance-tracker
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start the Server
```bash
npm start
```

Or with automatic restart on file changes (requires nodemon):
```bash
npm run dev
```

### 4. Access the Application
Open your browser and navigate to:
```
http://localhost:5001
```

## 📁 Project Structure

```
finance/
├── server.js              # Express server & API routes
├── utils.js              # Frontend utility functions (Toast, API, etc.)
├── package.json          # Node.js dependencies
├── .env                  # Environment variables
├── .gitignore           # Git ignore file
├── finance.db           # SQLite database (auto-created)
│
├── HTML Files:
├── index.html           # Landing page
├── login.html           # Login page
├── register.html        # Registration page
├── dashboard.html       # Main dashboard
├── expenses.html        # Expense tracking
├── rd and fd.html       # RD/FD calculator
├── rd and fd personal.html # RD/FD portfolio
├── reports.html         # Financial reports
│
├── JavaScript:
├── login.js            # Login logic
├── register.js         # Registration logic
├── dashboard.js        # Dashboard functionality
├── expenses.js         # Expense tracking logic
│
├── Stylesheets:
├── styles.css          # Global styles
├── login.css           # Login page styles
├── register.css        # Registration page styles
├── dashboard.css       # Dashboard styles
├── expenses.css        # Expense tracking styles
│
└── Images:
    ├── login.webp
    ├── dashboardlogin.jpg
    └── background login.jpeg
```

## 🔑 Environment Variables (.env)

```
PORT=5001
JWT_SECRET=super_secret_financial_tracker_key_123
```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login and get JWT token

### Expenses
- `GET /api/expenses/:userId` - Get all expenses for a user
- `POST /api/expenses` - Add a new expense
- `DELETE /api/expenses/:id` - Delete an expense

### Investments
- `GET /api/investments/:userId` - Get all investments for a user
- `POST /api/investments` - Add a new investment
- `DELETE /api/investments/:id` - Delete an investment

### Dashboard
- `GET /api/dashboard/summary/:userId` - Get financial overview

## 💡 Usage Guide

### 1. Registration
1. Click "Create Account" on the landing page
2. Enter username (3-20 characters), email, and password (6+ characters)
3. Real-time validation provides instant feedback
4. Click "Create Account"

### 2. Login
1. Enter your email and password
2. Click "Sign In"
3. You'll be redirected to the dashboard

### 3. Track Expenses
1. Go to "Expenses" page
2. Enter expense amount and select category
3. Choose transaction date
4. Click "Add Expense"
5. View expenses in the history table
6. Filter by month to see specific periods
7. Delete expenses using the delete button

### 4. View Dashboard
1. Dashboard shows real-time financial overview
2. Update your monthly salary by clicking "Edit" button
3. View expense breakdown by category (pie chart)
4. Compare income vs expenses by month (bar chart)
5. Select different months to filter data

### 5. Manage Investments
1. Go to "RD & FD Personal" to view your portfolio
2. Use "RD & FD Calculator" to calculate returns

## 🔒 Security Features

- Passwords hashed with bcrypt (10 salt rounds)
- JWT tokens with 24-hour expiration
- Session validation on protected pages
- CORS enabled for cross-origin requests
- Input validation on all forms
- HTML sanitization

## ⚙️ Configuration

### Change Server Port
Edit `.env`:
```
PORT=3000  # Change from 5001 to 3000
```

### Change Database
SQLite database is stored in `finance.db`. To reset:
```bash
rm finance.db
npm start  # Database will be recreated
```

### Customize JWT Secret
Edit `.env`:
```
JWT_SECRET=your_custom_secret_key_here
```

## 🎨 Customization

### Change Theme Colors
Edit the CSS files to customize:
- Gradient backgrounds
- Button colors
- Chart colors
- Card styles

### Add More Expense Categories
Edit `expenses.html` in the category select:
```html
<option value="Health">Health</option>
<option value="Transport">Transport</option>
```

## 🐛 Troubleshooting

### Server Won't Start
```bash
# Check if port 5001 is in use
lsof -i :5001
# If in use, change PORT in .env
```

### Database Error
```bash
# Delete and recreate database
rm finance.db
npm start
```

### Unable to Login
- Check if server is running on port 5001
- Clear browser cache and localStorage
- Check browser console for errors (F12)

### Styling Issues
- Hard refresh browser (Ctrl+Shift+R or Cmd+Shift+R)
- Clear browser cache
- Check CSS file references in HTML

## 📊 Data Models

### Users Table
```
id (INTEGER PRIMARY KEY)
username (TEXT UNIQUE)
email (TEXT UNIQUE)
password_hash (TEXT)
created_at (TIMESTAMP)
```

### Expenses Table
```
id (INTEGER PRIMARY KEY)
user_id (INTEGER FOREIGN KEY)
title (TEXT)
amount (REAL)
category (TEXT)
date (TEXT)
created_at (TIMESTAMP)
```

### Investments Table
```
id (INTEGER PRIMARY KEY)
user_id (INTEGER FOREIGN KEY)
type (TEXT)
principal (REAL)
rate (REAL)
tenure (INTEGER)
date (TEXT)
created_at (TIMESTAMP)
```

## 🚀 Performance Tips

- Dashboard auto-refreshes every 30 seconds
- Expenses are filtered client-side for faster responses
- Charts are destroyed and recreated to prevent memory leaks
- Debouncing on form inputs for efficient validation

## 📱 Mobile Support

- Fully responsive design
- Touch-friendly buttons and forms
- Mobile sidebar menu with toggle
- Optimized for screens 320px and up

## 🤝 Contributing

Feel free to fork, modify, and improve this project!

## 📄 License

MIT License - Free to use for personal and commercial projects

## 🎓 Learning Resources

- [Express.js Documentation](https://expressjs.com/)
- [SQLite3 npm Package](https://github.com/mapbox/node-sqlite3)
- [Chart.js Documentation](https://www.chartjs.org/)
- [JWT Authentication](https://jwt.io/)

## 📞 Support

For issues, questions, or suggestions:
1. Check the Troubleshooting section
2. Review browser console for errors (F12)
3. Check the API endpoints in the Network tab

---

**Made with ❤️ for better financial management**

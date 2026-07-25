const express = require('express');
const path = require('path');
const cors = require('cors');
const { Pool } = require('pg'); // Swapped sqlite3 for pg Connection Pooling
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Load environment configuration file
require('dotenv').config({ path: path.join(__dirname, '.env') });

// 🌟 FIX: Purge the agent/injector overrides breaking PostgreSQL authentication
delete process.env.PGPASSWORD;
delete process.env.PASSWORD;
delete process.env.DB_PASSWORD;

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname))); // Serve static files

// Initialize PostgreSQL Connection Pool with strict configurations
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'finance_tracker',
    password: String('Kitchu2006'), // 🌟 Forced strictly as a string to prevent env overrides
    port: 5432,
});

// Test PostgreSQL Connection & Initialize Layouts
pool.connect((err, client, release) => {
    if (err) {
        console.error('❌ PostgreSQL Database connection error:', err.stack);
    } else {
        console.log('✅ PostgreSQL database connected successfully via pgAdmin.');
        release();
        initializeTables();
    }
});

/**
 * Utility function to convert SQLite style parameter placeholders (?) 
 * to PostgreSQL positional placeholders ($1, $2, $3...) dynamically.
 */
function convertPlaceholders(query) {
    let index = 1;
    return query.replace(/\?/g, () => `$${index++}`);
}

// Helper function to run modifier queries (INSERT, UPDATE, DELETE)
async function runQuery(query, params = []) {
    const pgQuery = convertPlaceholders(query);
    const result = await pool.query(pgQuery, params);
    return result;
}

// Helper function for single-row retrieval queries
async function getQuery(query, params = []) {
    const pgQuery = convertPlaceholders(query);
    const result = await pool.query(pgQuery, params);
    return result.rows[0] || null;
}

// Helper function for multi-row data-logging queries
async function allQuery(query, params = []) {
    const pgQuery = convertPlaceholders(query);
    const result = await pool.query(pgQuery, params);
    return result.rows || [];
}

// Initialize structural database tables matching your precise relational schema
async function initializeTables() {
    // Migrated schema configurations using SERIAL primary keys and native constraints
    const createUsersTable = `
        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            username VARCHAR(50) UNIQUE NOT NULL,
            email VARCHAR(100) UNIQUE NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `;

    const createInvestmentsTable = `
        CREATE TABLE IF NOT EXISTS investments (
            id SERIAL PRIMARY KEY,
            user_id INTEGER NOT NULL,
            type VARCHAR(50) NOT NULL,
            principal NUMERIC(12, 2) NOT NULL,
            rate NUMERIC(5, 2) NOT NULL,
            tenure INTEGER NOT NULL,
            date DATE NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
        );
    `;

    const createExpensesTable = `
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
    `;

    try {
        await pool.query(createUsersTable);
        console.log('📊 Users schema architecture validated.');

        await pool.query(createInvestmentsTable);
        console.log('📈 Investments schema architecture validated.');

        await pool.query(createExpensesTable);
        console.log('💰 Expenses schema architecture validated.');
    } catch (err) {
        console.error('❌ Operational setup failure migrating tables:', err.message);
    }
}


// ==========================================
// AUTHENTICATION ROUTES (REGISTER & LOGIN)
// ==========================================

// 1. REGISTER USER
app.post('/api/auth/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ error: 'Please enter all fields' });
        }

        const userCheck = await allQuery(
            'SELECT * FROM users WHERE email = ? OR username = ?',
            [email, username]
        );

        if (userCheck.length > 0) {
            return res.status(400).json({ error: 'Username or Email already registered' });
        }

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        await runQuery(
            'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
            [username, email, passwordHash]
        );

        const newUser = await getQuery(
            'SELECT id, username, email FROM users WHERE username = ?',
            [username]
        );

        res.status(201).json({ message: 'User registered successfully!', user: newUser });
    } catch (err) {
        console.error('Registration error:', err);
        res.status(500).json({ error: err.message });
    }
});

// 2. LOGIN USER
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Please fill in all fields' });
        }

        const user = await getQuery('SELECT * FROM users WHERE email = ?', [email]);

        if (!user) {
            return res.status(400).json({ error: 'Invalid Email or Password' });
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(400).json({ error: 'Invalid Email or Password' });
        }

        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET || 'super_secret_key', { expiresIn: '24h' });

        res.json({
            message: 'Login successful!',
            token,
            user: { id: user.id, username: user.username, email: user.email }
        });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: err.message });
    }
});


// ==========================================
// PORTFOLIO ASSET INVESTMENT API ROUTES
// ==========================================

// 3. GET ALL INVESTMENTS FOR LOGGED-IN USER
app.get('/api/investments/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const investments = await allQuery(
            'SELECT * FROM investments WHERE user_id = ? ORDER BY date DESC',
            [userId]
        );
        res.json(investments);
    } catch (err) {
        console.error('Get investments error:', err);
        res.status(500).json({ error: err.message });
    }
});

// 4. ADD NEW INVESTMENT LINKED TO USER
app.post('/api/investments', async (req, res) => {
    try {
        const { userId, type, principal, rate, tenure, date } = req.body;

        if (!userId || !type || !principal || !rate || !tenure || !date) {
            return res.status(400).json({ error: 'All investment fields are required' });
        }

        await runQuery(
            'INSERT INTO investments (user_id, type, principal, rate, tenure, date) VALUES (?, ?, ?, ?, ?, ?)',
            [userId, type, principal, rate, tenure, date]
        );

        // PostgreSQL requires explicit sorting fallback to locate the final inserted row via ID values
        const investment = await getQuery(
            'SELECT * FROM investments WHERE user_id = ? ORDER BY id DESC LIMIT 1',
            [userId]
        );

        res.status(201).json(investment);
    } catch (err) {
        console.error('Add investment error:', err);
        res.status(400).json({ error: err.message });
    }
});

// 5. DELETE SPECIFIC INVESTMENT ROW
app.delete('/api/investments/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await runQuery('DELETE FROM investments WHERE id = ?', [id]);
        res.json({ message: 'Asset entry dropped successfully.' });
    } catch (err) {
        console.error('Delete investment error:', err);
        res.status(500).json({ error: err.message });
    }
});

// ==========================================
// EXPENSES TRACKER API ROUTES
// ==========================================

// 6. GET ALL EXPENSES FOR A LOGGED-IN USER
app.get('/api/expenses/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const expenses = await allQuery(
            'SELECT * FROM expenses WHERE user_id = ? ORDER BY date DESC',
            [userId]
        );
        res.json(expenses);
    } catch (err) {
        console.error('Get expenses error:', err);
        res.status(500).json({ error: err.message });
    }
});

// 7. ADD A NEW EXPENSE
app.post('/api/expenses', async (req, res) => {
    try {
        const { userId, title, amount, category, date } = req.body;

        if (!userId || !title || !amount || !category || !date) {
            return res.status(400).json({ error: 'All expense fields are required' });
        }

        await runQuery(
            'INSERT INTO expenses (user_id, title, amount, category, date) VALUES (?, ?, ?, ?, ?)',
            [userId, title, amount, category, date]
        );

        const expense = await getQuery(
            'SELECT * FROM expenses WHERE user_id = ? ORDER BY id DESC LIMIT 1',
            [userId]
        );

        res.status(201).json(expense);
    } catch (err) {
        console.error('Add expense error:', err);
        res.status(400).json({ error: err.message });
    }
});

// 8. DELETE AN EXPENSE ROW
app.delete('/api/expenses/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await runQuery('DELETE FROM expenses WHERE id = ?', [id]);
        res.json({ message: 'Expense record successfully removed.' });
    } catch (err) {
        console.error('Delete expense error:', err);
        res.status(500).json({ error: err.message });
    }
});

// ==========================================
// DASHBOARD METRICS SUMMARY API ROUTE
// ==========================================

// 9. GET: Fetch aggregated financial overview statistics
app.get('/api/dashboard/summary/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        const investments = await allQuery(
            'SELECT type, principal, rate, tenure FROM investments WHERE user_id = ?',
            [userId]
        );

        const expenseResult = await getQuery(
            'SELECT SUM(amount) as total_expenses FROM expenses WHERE user_id = ?',
            [userId]
        );

        res.json({
            investments: investments,
            totalExpenses: parseFloat(expenseResult?.total_expenses || 0)
        });
    } catch (err) {
        console.error('Dashboard summary error:', err);
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`🚀 Server listening smoothly on port ${PORT}`));
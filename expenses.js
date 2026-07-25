// Application Session Initialization & Security Check
const userId = localStorage.getItem('userId');
const username = localStorage.getItem('username');

// Kick user out to login if unauthorized
if (!userId) {
    alert('Session expired or unauthorized access. Please log in first.');
    window.location.href = 'login.html';
}

document.addEventListener('DOMContentLoaded', () => {
    // Dynamically update username display if the element exists
    const usernameDisplay = document.getElementById('username-display');
    if (usernameDisplay && username) {
        usernameDisplay.textContent = username;
    }

    renderExpenseHistoryFromDB(); // Pull directly from PostgreSQL backend
    setupNavigationRoutes();
    setupFormSubmission();
    setupMonthFilterListener();
    
    // Auto-populate form input field to current calendar date
    document.getElementById('expense-date').valueAsDate = new Date();
});

// Setup event listener for the month selection dropdown
function setupMonthFilterListener() {
    const monthFilter = document.getElementById('month-filter');
    if (monthFilter) {
        monthFilter.addEventListener('change', () => {
            renderExpenseHistoryFromDB();
        });
    }
}

// Fetch user-specific records directly from the database and apply filters
async function renderExpenseHistoryFromDB() {
    const expenseLedgerBody = document.getElementById('expense-ledger-body');
    const selectedMonth = document.getElementById('month-filter')?.value || 'All';
    
    if (!expenseLedgerBody) return;
    expenseLedgerBody.innerHTML = '';

    try {
        // Pointing cleanly to your active server running on port 5001
        const response = await fetch(`http://localhost:5001/api/expenses/${userId}`);
        if (!response.ok) throw new Error('Failed to retrieve expenses');
        
        const expenses = await response.json();

        // Filter the rows based on the dropdown selection
        const filteredExpenses = expenses.filter(exp => {
            if (selectedMonth === 'All') return true;
            const expDate = new Date(exp.date);
            const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
            return monthNames[expDate.getMonth()] === selectedMonth;
        });

        if (filteredExpenses.length === 0) {
            // Updated colspan to 5 to span the complete width of the new structural table format
            expenseLedgerBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#64748b;">No expenses recorded for this period.</td></tr>`;
            return;
        }

        // Render each matching row inside our HTML table body (5 Columns)
        filteredExpenses.forEach(exp => {
            const formattedDate = new Date(exp.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
            const tr = document.createElement('tr');
            tr.id = `expense-row-${exp.id}`;
            tr.innerHTML = `
                <td>${formattedDate}</td>
                <td>${exp.title || 'No Description'}</td>
                <td><span class="category-tag">${exp.category}</span></td>
                <td class="amount-cell">₹${parseFloat(exp.amount).toFixed(2)}</td>
                <td><button class="delete-btn" onclick="deleteExpenseFromDB(${exp.id})">🗑️ Delete</button></td>
            `;
            expenseLedgerBody.appendChild(tr);
        });

    } catch (err) {
        console.error('Error loading history table:', err);
        expenseLedgerBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#ef4444;">Failed to load transaction logs.</td></tr>`;
    }
}

// Intercept expense submission form to sync it safely with PostgreSQL backend
function setupFormSubmission() {
    const form = document.getElementById('expense-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Extracted description using correct structural element ID mapping
        const title = document.getElementById('expense-title').value.trim();
        const amount = document.getElementById('expense-amount').value.trim();
        const category = document.getElementById('expense-category').value;
        const date = document.getElementById('expense-date').value;
        const submitBtn = form.querySelector('button[type="submit"]');

        if (!title) {
            alert('❌ Please enter a valid description title.');
            return;
        }

        if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
            alert('❌ Please enter a valid positive numeric amount.');
            return;
        }

        if (submitBtn) submitBtn.disabled = true;

        try {
            // Pointing cleanly to your active server running on port 5001
            const response = await fetch('http://localhost:5001/api/expenses', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    userId: parseInt(userId), // Modified to camelCase match backend schema properties
                    title: title,             // Provided description value string to backend checks
                    amount: parseFloat(amount), 
                    category: category, 
                    date: date 
                })
            });

            if (response.ok) {
                form.reset();
                document.getElementById('expense-date').valueAsDate = new Date();
                await renderExpenseHistoryFromDB(); // Instantly refresh table view
            } else {
                const data = await response.json();
                alert(`❌ Failed to log transaction: ${data.error || 'Server rejected inputs.'}`);
            }
        } catch (err) {
            console.error('Submission error:', err);
            alert('🔌 Connection error. Please ensure your backend server is active on port 5001.');
        } finally {
            if (submitBtn) submitBtn.disabled = false;
        }
    });
}

// Purge individual expense row out of DB matching target primary key
async function deleteExpenseFromDB(recordId) {
    if (confirm('Are you sure you want to remove this expense record?')) {
        const targetRow = document.getElementById(`expense-row-${recordId}`);
        if (targetRow) {
            targetRow.style.opacity = '0.4'; // Visual feedback
            
            try {
                // Pointing cleanly to your active server running on port 5001
                const response = await fetch(`http://localhost:5001/api/expenses/${recordId}`, {
                    method: 'DELETE'
                });

                if (response.ok) {
                    renderExpenseHistoryFromDB();
                } else {
                    alert('Could not erase that data row from the server.');
                    renderExpenseHistoryFromDB(); 
                }
            } catch (err) {
                console.error('Delete error:', err);
                alert('Network execution exception while purging expense.');
                renderExpenseHistoryFromDB();
            }
        }
    }
}

// Router paths matching dashboard redirection systems
function setupNavigationRoutes() {
    document.getElementById('nav-dashboard')?.addEventListener('click', () => { window.location.href = 'dashboard.html'; });
    document.getElementById('nav-expenses')?.addEventListener('click', () => { window.location.href = 'expenses.html'; });
    document.getElementById('nav-personal')?.addEventListener('click', () => { window.location.href = 'rd and fd personal.html'; });
    document.getElementById('nav-calculator')?.addEventListener('click', () => { window.location.href = 'rd and fd.html'; });
    document.getElementById('nav-reports')?.addEventListener('click', () => { window.location.href = 'reports.html'; });
    
    document.getElementById('logout-btn')?.addEventListener('click', () => { 
        localStorage.clear(); // Safe clean storage clear
        window.location.href = 'login.html'; 
    });
}
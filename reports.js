// Application Session Initialization & Security Check
const userId = localStorage.getItem('userId');
const username = localStorage.getItem('username');

// Kick user out to login if they try to bypass the login portal
if (!userId) {
    alert('Session expired or unauthorized access. Please log in first.');
    window.location.href = 'login.html';
}

document.addEventListener('DOMContentLoaded', () => {
    generateFinancialReportFromDB(); // Pull directly from PostgreSQL
    setupNavigationRoutes();
});

// Primary calculations parsing engine for report output fields
async function generateFinancialReportFromDB() {
    const totalSalary = parseFloat(localStorage.getItem('userSalary')) || 75000;
    
    // Select HTML DOM metric view nodes
    const reportsTableBody = document.getElementById('reports-table-body');
    const totalSavingsElement = document.getElementById('report-total-savings');
    const savingsRateElement = document.getElementById('report-savings-rate');
    const topCategoryElement = document.getElementById('report-top-category');
    const statusBadgeElement = document.getElementById('report-status-badge');

    if (!reportsTableBody) return;
    reportsTableBody.innerHTML = '';

    // Calendar month sorting sequence helper arrays
    const monthsArray = [
        "January", "February", "March", "April", "May", "June", 
        "July", "August", "September", "October", "November", "December"
    ];

    // Initialize structured tracking objects for calendar keys
    let monthlyBreakdown = {};
    monthsArray.forEach(m => {
        monthlyBreakdown[m] = { income: totalSalary, expenses: 0 };
    });

    try {
        // Asynchronously fetch active records directly from user tables over API
        const response = await fetch(`http://localhost:5001/api/expenses/${userId}`);
        if (!response.ok) throw new Error('Could not pull expenses ledger records');

        const databaseExpenses = await response.json();

        let totalExpensesSum = 0;
        let categoriesMap = {};

        databaseExpenses.forEach(item => {
            const amt = parseFloat(item.amount || 0);
            totalExpensesSum += amt;

            // Group transactions by category to isolate top category spend
            let cat = item.category || 'Other';
            categoriesMap[cat] = (categoriesMap[cat] || 0) + amt;

            // Parse PostgreSQL timestamps into Month strings
            if (item.date) {
                const dateObj = new Date(item.date);
                const monthName = dateObj.toLocaleString('en-US', { month: 'long' });
                if (monthlyBreakdown[monthName]) {
                    monthlyBreakdown[monthName].expenses += amt;
                }
            }
        });

        // Compute Lifetime Cumulative Savings Stats
        const lifetimeIncomePool = totalSalary * 12; 
        const totalNetSavings = Math.max(0, lifetimeIncomePool - totalExpensesSum);
        const overallSavingsRate = lifetimeIncomePool > 0 ? Math.round((totalNetSavings / lifetimeIncomePool) * 100) : 0;

        // Isolate top category name string dynamically
        let topCategoryName = "None";
        let maxCategorySpend = 0;
        for (let key in categoriesMap) {
            if (categoriesMap[key] > maxCategorySpend) {
                maxCategorySpend = categoriesMap[key];
                topCategoryName = key;
            }
        }

        // Dynamic status badge colorizer metrics logic
        let financeStatusText = "Stable";
        let financeStatusColor = "#2e7d32"; // Green
        let financeStatusBg = "#e8f5e9";

        if (overallSavingsRate < 20) {
            financeStatusText = "Critical Action Required";
            financeStatusColor = "#c62828"; // Red
            financeStatusBg = "#ffebee";
        } else if (overallSavingsRate >= 20 && overallSavingsRate < 40) {
            financeStatusText = "Needs Improvement";
            financeStatusColor = "#ef6c00"; // Orange
            financeStatusBg = "#fff3e0";
        }

        // Write calculated parameters instantly to UI summary metric panels
        if (totalSavingsElement) totalSavingsElement.innerText = "₹" + totalNetSavings.toLocaleString('en-IN');
        if (savingsRateElement) savingsRateElement.innerText = overallSavingsRate + "%";
        if (topCategoryElement) topCategoryElement.innerText = topCategoryName;
        
        if (statusBadgeElement) {
            statusBadgeElement.innerText = financeStatusText;
            statusBadgeElement.style.color = financeStatusColor;
            statusBadgeElement.style.backgroundColor = financeStatusBg;
        }

        // Render dynamic overview table statements rows
        let visibleRowsCounter = 0;
        monthsArray.forEach(month => {
            const data = monthlyBreakdown[month];
            
            // Only output rows for months where user has real data transactions logged to keep charts clean
            if (data.expenses > 0) {
                visibleRowsCounter++;
                const netSavings = data.income - data.expenses;
                const tr = document.createElement('tr');
                
                tr.innerHTML = `
                    <td><strong>${month}</strong></td>
                    <td style="color: #2e7d32;">₹${data.income.toLocaleString('en-IN')}</td>
                    <td style="color: #c62828;">₹${data.expenses.toLocaleString('en-IN')}</td>
                    <td style="font-weight: bold; color: ${netSavings >= 0 ? '#2e7d32' : '#c62828'};">
                        ₹${netSavings.toLocaleString('en-IN')}
                    </td>
                `;
                reportsTableBody.appendChild(tr);
            }
        });

        if (visibleRowsCounter === 0) {
            reportsTableBody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#555; padding:20px;">No historical timelines generated yet. Enter an expense to begin tracking.</td></tr>`;
        }

    } catch (err) {
        console.error("Reports computation error:", err);
        reportsTableBody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:red; padding:20px;">Failed to link reporting statistics over backend.</td></tr>`;
    }
}

// Router paths matching dashboard navigation redirection suites
function setupNavigationRoutes() {
    document.getElementById('nav-dashboard').addEventListener('click', () => { window.location.href = 'dashboard.html'; });
    document.getElementById('nav-expenses').addEventListener('click', () => { window.location.href = 'expenses.html'; });
    document.getElementById('nav-personal').addEventListener('click', () => { window.location.href = 'rd and fd personal.html'; });
    document.getElementById('nav-calculator').addEventListener('click', () => { window.location.href = 'rd and fd.html'; });
    document.getElementById('nav-reports').addEventListener('click', () => { window.location.href = 'reports.html'; });
    
    document.getElementById('logout-btn').addEventListener('click', () => { 
        localStorage.clear(); // Safe clean storage clear to destroy session details on exit
        window.location.href = 'login.html'; 
    });
}
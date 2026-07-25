/**
 * ============================================
 * DASHBOARD - Financial Overview & Analytics
 * ============================================
 */

// Session Initialization
const userId = SessionManager.getUserId();
const username = SessionManager.getUsername();

if (!SessionManager.requireAuth('index.html')) {
    throw new Error('Unauthorized access');
}

// DOM Elements
let categoryChartInstance = null;
let incomeExpenseChartInstance = null;

// Initialize Dashboard on Page Load
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('username-display').textContent = username;
    initializeSalaryModal();
    setupNavigationRoutes();
    setupMonthFilters();
    setupMobileMenu();
    loadDashboardData();
});

/**
 * Load and Display Dashboard Data
 */
async function loadDashboardData() {
    try {
        const salaryDisplay = document.getElementById('display-salary');
        const expenseDisplay = document.getElementById('display-expense');
        const balanceDisplay = document.getElementById('display-balance');

        // Show loading state
        salaryDisplay.textContent = '...';
        expenseDisplay.textContent = '...';
        balanceDisplay.textContent = '...';

        // Fetch data from API
        const response = await fetch(`http://localhost:5001/api/dashboard/summary/${userId}`);
        if (!response.ok) throw new Error('Failed to load dashboard data');

        const data = await response.json();

        // Get user salary from localStorage
        let totalSalary = parseFloat(localStorage.getItem('userSalary')) || 75000;

        // Calculate total expenses
        let totalExpenses = data.totalExpenses || 0;

        // Calculate balance
        let balance = totalSalary - totalExpenses;

        // Display metrics
        salaryDisplay.textContent = formatCurrency(totalSalary);
        expenseDisplay.textContent = formatCurrency(totalExpenses);
        balanceDisplay.textContent = formatCurrency(balance);

        // Update chart
        await updateCharts(data);
    } catch (error) {
        console.error('Dashboard load error:', error);
        Toast.error('Failed to load dashboard data');
    }
}

/**
 * Update Charts with Data
 */
async function updateCharts(data) {
    try {
        // Fetch all expenses for category analysis
        const expensesResponse = await fetch(`http://localhost:5001/api/expenses/${userId}`);
        const allExpenses = await expensesResponse.json();

        const monthFilter = document.getElementById('month-category').value;

        // Filter expenses by month if specified
        let filteredExpenses = allExpenses;
        if (monthFilter !== 'All') {
            filteredExpenses = allExpenses.filter(expense => {
                const expenseDate = new Date(expense.date);
                const monthName = expenseDate.toLocaleString('en-US', { month: 'long' });
                return monthName === monthFilter;
            });
        }

        // Update Category Chart
        updateCategoryChart(filteredExpenses);

        // Update Income vs Expense Chart
        updateIncomeExpenseChart(allExpenses);
    } catch (error) {
        console.error('Chart update error:', error);
    }
}

/**
 * Update Category Pie Chart
 */
function updateCategoryChart(expenses) {
    const categoryData = {};
    expenses.forEach(expense => {
        categoryData[expense.category] = (categoryData[expense.category] || 0) + parseFloat(expense.amount);
    });

    const labels = Object.keys(categoryData);
    const data = Object.values(categoryData);

    const colors = [
        '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
        '#FF9F40', '#C9CBCF', '#FF6384', '#36A2EB', '#FFCE56'
    ];

    const ctx = document.getElementById('categoryChart');
    if (!ctx) return;

    // Destroy existing chart if it exists
    if (categoryChartInstance) {
        categoryChartInstance.destroy();
    }

    categoryChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors.slice(0, labels.length),
                borderColor: '#fff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: { size: 12, weight: '600' }
                    }
                }
            }
        }
    });
}

/**
 * Update Income vs Expense Bar Chart
 */
function updateIncomeExpenseChart(allExpenses) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyExpenses = new Array(12).fill(0);
    const salary = parseFloat(localStorage.getItem('userSalary')) || 75000;

    allExpenses.forEach(expense => {
        const date = new Date(expense.date);
        const month = date.getMonth();
        monthlyExpenses[month] += parseFloat(expense.amount);
    });

    const monthlyIncome = new Array(12).fill(salary);

    const ctx = document.getElementById('incomeExpenseChart');
    if (!ctx) return;

    // Destroy existing chart if it exists
    if (incomeExpenseChartInstance) {
        incomeExpenseChartInstance.destroy();
    }

    incomeExpenseChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: months,
            datasets: [
                {
                    label: 'Income',
                    data: monthlyIncome,
                    backgroundColor: '#22c55e',
                    borderRadius: 6
                },
                {
                    label: 'Expenses',
                    data: monthlyExpenses,
                    backgroundColor: '#ef4444',
                    borderRadius: 6
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    labels: {
                        padding: 15,
                        font: { size: 12, weight: '600' }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '₹' + value.toLocaleString();
                        }
                    }
                }
            }
        }
    });
}

/**
 * Setup Month Filter Listeners
 */
function setupMonthFilters() {
    document.getElementById('month-category').addEventListener('change', loadDashboardData);
    document.getElementById('month-cashflow').addEventListener('change', loadDashboardData);
}

/**
 * Initialize Salary Edit Modal
 */
function initializeSalaryModal() {
    const modal = document.getElementById('salary-modal');
    const salaryInput = document.getElementById('salary-input');
    const confirmBtn = document.getElementById('salary-confirm-btn');
    const cancelBtn = document.getElementById('salary-cancel-btn');
    const editBtn = document.getElementById('edit-salary-btn');

    // Set current salary in input
    const currentSalary = localStorage.getItem('userSalary') || 75000;
    salaryInput.value = currentSalary;

    editBtn.addEventListener('click', () => {
        modal.style.display = 'flex';
    });

    confirmBtn.addEventListener('click', () => {
        const newSalary = parseFloat(salaryInput.value);
        
        if (!FormValidator.validateAmount(newSalary)) {
            Toast.error('Please enter a valid amount');
            return;
        }

        localStorage.setItem('userSalary', newSalary);
        Toast.success('Salary updated successfully!');
        modal.style.display = 'none';
        loadDashboardData();
    });

    cancelBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    // Close modal on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
}

/**
 * Setup Navigation Routes
 */
function setupNavigationRoutes() {
    const navButtons = {
        'nav-dashboard': 'dashboard.html',
        'nav-expenses': 'expenses.html',
        'nav-personal': 'rd and fd personal.html',
        'nav-calculator': 'rd and fd.html',
        'nav-reports': 'reports.html',
        'logout-btn': null
    };

    Object.entries(navButtons).forEach(([btnId, route]) => {
        const btn = document.getElementById(btnId);
        if (btn) {
            btn.addEventListener('click', () => {
                if (route === null) {
                    // Logout
                    SessionManager.clearSession();
                    Toast.success('Logged out successfully');
                    setTimeout(() => {
                        window.location.href = 'index.html';
                    }, 1000);
                } else {
                    window.location.href = route;
                }
            });
        }
    });
}

/**
 * Setup Mobile Menu Toggle
 */
function setupMobileMenu() {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('toggle-sidebar-btn');

    // Show toggle button on mobile
    if (window.innerWidth <= 768) {
        toggleBtn.style.display = 'inline-block';
    }

    window.addEventListener('resize', () => {
        if (window.innerWidth <= 768) {
            toggleBtn.style.display = 'inline-block';
        } else {
            toggleBtn.style.display = 'none';
            sidebar.classList.remove('active');
        }
    });

    toggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('active');
    });

    // Close sidebar when a nav button is clicked
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                sidebar.classList.remove('active');
            }
        });
    });
}

// Reload data every 30 seconds for real-time updates
setInterval(loadDashboardData, 30000);

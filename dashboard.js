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
let investmentGrowthChartInstance = null;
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

        // Fetch aggregated summary data from API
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

        // Update charts with data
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
        const allExpenses = expensesResponse.ok ? await expensesResponse.json() : [];

        // Fetch all investments if not present in summary data
        let investments = data.investments;
        if (!investments || investments.length === 0) {
            const invResponse = await fetch(`http://localhost:5001/api/investments/${userId}`);
            if (invResponse.ok) {
                investments = await invResponse.json();
            }
        }

        const monthFilter = document.getElementById('month-category') ? document.getElementById('month-category').value : 'All';

        // Filter expenses by month if specified
        let filteredExpenses = allExpenses;
        if (monthFilter !== 'All') {
            filteredExpenses = allExpenses.filter(expense => {
                const expenseDate = new Date(expense.date);
                const monthName = expenseDate.toLocaleString('en-US', { month: 'long' });
                return monthName === monthFilter;
            });
        }

        // 1. Update Category Breakdown Pie Chart
        updateCategoryChart(filteredExpenses);

        // 2. Update Investment Growth Bar Chart
        updateInvestmentGrowthChart(investments || []);

        // 3. Update Income vs Expense Trend Bar Chart
        updateIncomeExpenseChart(allExpenses);
    } catch (error) {
        console.error('Chart update error:', error);
    }
}

/**
 * Update Category Pie Chart (Frontend Innovation: Visual Expense Breakdown)
 */
function updateCategoryChart(expenses) {
    const ctx = document.getElementById('categoryChart');
    const emptyState = document.getElementById('category-empty-state');
    if (!ctx) return;

    // Destroy existing chart if it exists
    if (categoryChartInstance) {
        categoryChartInstance.destroy();
        categoryChartInstance = null;
    }

    if (!expenses || expenses.length === 0) {
        if (emptyState) emptyState.style.display = 'flex';
        ctx.style.display = 'none';
        return;
    }

    const categoryData = {};
    expenses.forEach(expense => {
        const cat = expense.category || 'Other';
        categoryData[cat] = (categoryData[cat] || 0) + parseFloat(expense.amount || 0);
    });

    const labels = Object.keys(categoryData);
    const data = Object.values(categoryData);
    const totalSpent = data.reduce((sum, val) => sum + val, 0);

    if (labels.length === 0 || totalSpent === 0) {
        if (emptyState) emptyState.style.display = 'flex';
        ctx.style.display = 'none';
        return;
    }

    if (emptyState) emptyState.style.display = 'none';
    ctx.style.display = 'block';

    const vibrantPalette = [
        '#6366f1', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6',
        '#06b6d4', '#f43f5e', '#14b8a6', '#eab308', '#3b82f6'
    ];

    categoryChartInstance = new Chart(ctx, {
        type: 'pie', // Explicitly a Pie Chart for Visual Financial Innovation
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: vibrantPalette.slice(0, labels.length),
                borderColor: '#ffffff',
                borderWidth: 2,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 12,
                        font: { size: 12, weight: '600', family: "'Segoe UI', sans-serif" },
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.raw || 0;
                            const percentage = totalSpent > 0 ? ((value / totalSpent) * 100).toFixed(1) : 0;
                            return ` ${label}: ₹${Number(value).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

/**
 * Update Investment Growth Bar Graph (Frontend Innovation: Visual Portfolio Returns)
 */
function updateInvestmentGrowthChart(investments) {
    const ctx = document.getElementById('investmentGrowthChart');
    const emptyState = document.getElementById('investment-empty-state');
    if (!ctx) return;

    if (investmentGrowthChartInstance) {
        investmentGrowthChartInstance.destroy();
        investmentGrowthChartInstance = null;
    }

    if (!investments || investments.length === 0) {
        if (emptyState) emptyState.style.display = 'flex';
        ctx.style.display = 'none';
        return;
    }

    let rdInvested = 0;
    let rdMaturity = 0;
    let fdInvested = 0;
    let fdMaturity = 0;

    investments.forEach(asset => {
        const principal = parseFloat(asset.principal) || 0;
        const r = (parseFloat(asset.rate) || 0) / 100;
        const t = parseFloat(asset.tenure) || 0;

        if (asset.type === 'FD') {
            // Quarterly compounding for Fixed Deposits
            const mat = principal * Math.pow((1 + r / 4), (4 * t));
            fdInvested += principal;
            fdMaturity += mat;
        } else if (asset.type === 'RD') {
            // Monthly compounding for Recurring Deposits
            const totalMonths = t * 12;
            const netInvested = principal * totalMonths;
            let mat = 0;
            for (let i = 1; i <= totalMonths; i++) {
                mat += principal * Math.pow((1 + r / 4), (4 * (totalMonths - i + 1) / 12));
            }
            rdInvested += netInvested;
            rdMaturity += mat;
        }
    });

    const totalInvested = rdInvested + fdInvested;
    const totalMaturity = rdMaturity + fdMaturity;

    if (totalInvested === 0) {
        if (emptyState) emptyState.style.display = 'flex';
        ctx.style.display = 'none';
        return;
    }

    if (emptyState) emptyState.style.display = 'none';
    ctx.style.display = 'block';

    const labels = [];
    const investedData = [];
    const maturityData = [];

    if (rdInvested > 0) {
        labels.push('RD (Recurring)');
        investedData.push(Math.round(rdInvested));
        maturityData.push(Math.round(rdMaturity));
    }
    if (fdInvested > 0) {
        labels.push('FD (Fixed)');
        investedData.push(Math.round(fdInvested));
        maturityData.push(Math.round(fdMaturity));
    }
    labels.push('Total Portfolio');
    investedData.push(Math.round(totalInvested));
    maturityData.push(Math.round(totalMaturity));

    investmentGrowthChartInstance = new Chart(ctx, {
        type: 'bar', // Bar graph displaying investment growth & maturity returns
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Invested Principal',
                    data: investedData,
                    backgroundColor: '#3b82f6',
                    borderRadius: 6,
                    barPercentage: 0.65
                },
                {
                    label: 'Projected Maturity Value',
                    data: maturityData,
                    backgroundColor: '#10b981',
                    borderRadius: 6,
                    barPercentage: 0.65
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 12,
                        font: { size: 12, weight: '600' }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const val = context.raw || 0;
                            return ` ${context.dataset.label}: ₹${val.toLocaleString('en-IN')}`;
                        },
                        afterBody: function(items) {
                            if (items.length >= 2) {
                                const invested = items[0].raw || 0;
                                const maturity = items[1].raw || 0;
                                const gain = maturity - invested;
                                const pct = invested > 0 ? ((gain / invested) * 100).toFixed(1) : 0;
                                return `Estimated Profit: +₹${gain.toLocaleString('en-IN')} (+${pct}%)`;
                            }
                            return '';
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '₹' + Number(value).toLocaleString('en-IN');
                        }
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
        if (month >= 0 && month < 12) {
            monthlyExpenses[month] += parseFloat(expense.amount || 0);
        }
    });

    const monthlyIncome = new Array(12).fill(salary);

    const ctx = document.getElementById('incomeExpenseChart');
    if (!ctx) return;

    // Destroy existing chart if it exists
    if (incomeExpenseChartInstance) {
        incomeExpenseChartInstance.destroy();
        incomeExpenseChartInstance = null;
    }

    incomeExpenseChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: months,
            datasets: [
                {
                    label: 'Monthly Income',
                    data: monthlyIncome,
                    backgroundColor: '#10b981',
                    borderRadius: 6
                },
                {
                    label: 'Monthly Expenses',
                    data: monthlyExpenses,
                    backgroundColor: '#ef4444',
                    borderRadius: 6
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 12,
                        font: { size: 12, weight: '600' }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const val = context.raw || 0;
                            return ` ${context.dataset.label}: ₹${val.toLocaleString('en-IN')}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '₹' + Number(value).toLocaleString('en-IN');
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
    const monthCat = document.getElementById('month-category');
    if (monthCat) {
        monthCat.addEventListener('change', loadDashboardData);
    }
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

let currentMode = 'FD';

// Grab Interactive Node Tokens
const fdTab = document.getElementById('fd-tab');
const rdTab = document.getElementById('rd-tab');
const investmentLabel = document.getElementById('investment-label');
const resultHeading = document.getElementById('result-heading');
const calcSubmitBtn = document.getElementById('calc-submit-btn');

const amtInput = document.getElementById('investment-amount');
const rateInput = document.getElementById('interest-rate');
const tenureInput = document.getElementById('tenure-years');

// Core App Initialization Anchor
document.addEventListener('DOMContentLoaded', () => {
    performCalculation();
    setupNavigationRoutes();
    setupRealtimeInputListeners();
});

// Real-Time Event Loop Listener Hook
function setupRealtimeInputListeners() {
    [amtInput, rateInput, tenureInput].forEach(element => {
        if (element) {
            element.addEventListener('input', performCalculation);
        }
    });
}

// Tab Mode Structural Redefinition Function
function switchMode(mode) {
    currentMode = mode;
    fdTab.classList.remove('active');
    rdTab.classList.remove('active');
    
    if (mode === 'FD') {
        fdTab.classList.add('active');
        investmentLabel.innerText = "Principal Amount (₹)";
        resultHeading.innerText = "FD Investment Breakdown";
    } else {
        rdTab.classList.add('active');
        investmentLabel.innerText = "Monthly Contribution (₹)";
        resultHeading.innerText = "RD Investment Breakdown";
    }
    performCalculation();
}

// Tab Event Listener Declarations
if (fdTab) fdTab.addEventListener('click', () => switchMode('FD'));
if (rdTab) rdTab.addEventListener('click', () => switchMode('RD'));
if (calcSubmitBtn) calcSubmitBtn.addEventListener('click', performCalculation);

// Core Compound Interest Math Formulation Engine
function performCalculation() {
    const P = parseFloat(amtInput.value) || 0;
    const r = parseFloat(rateInput.value) || 0;
    const t = parseFloat(tenureInput.value) || 0;

    let totalInvested = 0;
    let maturityValue = 0;

    if (P <= 0 || r <= 0 || t <= 0) return;

    if (currentMode === 'FD') {
        totalInvested = P;
        // FD formulation using standard quarterly compounding formula
        const annualRate = r / 100;
        maturityValue = P * Math.pow((1 + annualRate / 4), (4 * t));
    } else {
        const totalMonths = t * 12;
        totalInvested = P * totalMonths;
        const annualRate = r / 100;
        
        // Accurate iteration compound calculation for monthly investments
        for (let i = 1; i <= totalMonths; i++) {
            maturityValue += P * Math.pow((1 + annualRate / 4), (4 * (totalMonths - i + 1) / 12));
        }
    }

    const estimatedInterest = Math.max(0, maturityValue - totalInvested);

    // Safe Output Display Formatter Rendering Engine
    document.getElementById('display-invested').innerText = `₹${totalInvested.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    document.getElementById('display-interest').innerText = `₹${estimatedInterest.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    document.getElementById('display-total').innerText = `₹${maturityValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Setup Clean Sidebar App Navigation Controls
function setupNavigationRoutes() {
    document.getElementById('nav-dashboard')?.addEventListener('click', () => { window.location.href = 'dashboard.html'; });
    document.getElementById('nav-expenses')?.addEventListener('click', () => { window.location.href = 'expenses.html'; });
    document.getElementById('nav-personal')?.addEventListener('click', () => { window.location.href = 'rd and fd personal.html'; });
    document.getElementById('nav-calculator')?.addEventListener('click', () => { window.location.href = 'rd and fd.html'; });
    document.getElementById('nav-reports')?.addEventListener('click', () => { window.location.href = 'reports.html'; });
    
    document.getElementById('logout-btn')?.addEventListener('click', () => { 
        localStorage.clear();
        window.location.href = 'login.html'; 
    });
}
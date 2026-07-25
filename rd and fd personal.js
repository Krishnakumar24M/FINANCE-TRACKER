// Application Session Initialization & Security Check
const userId = localStorage.getItem('userId');
const username = localStorage.getItem('username');

// Kick user out to login if unauthorized
if (!userId) {
    alert('Session expired or unauthorized access. Please log in first.');
    window.location.href = 'login.html';
}

// Target DOM Interactive Elements
const recordModal = document.getElementById('record-modal');
const openModalBtn = document.getElementById('open-modal-btn');
const closeModalBtn = document.getElementById('close-modal-btn');
const investmentForm = document.getElementById('investment-form');
const formTypeField = document.getElementById('form-type');
const formAmountLabel = document.getElementById('form-amount-label');
const ledgerTableBody = document.getElementById('ledger-table-body');

// Application Hook Listener
document.addEventListener('DOMContentLoaded', () => {
    // Populate username display header if available
    const userDisplay = document.getElementById('username-display');
    if (userDisplay && username) {
        userDisplay.textContent = username;
    }

    loadLedgerDataFromDB(); // Pull directly from port 5001 PostgreSQL API
    setupNavigationRoutes();
});

// Show / Hide Pop-up Modal Controls
if (openModalBtn) {
    openModalBtn.addEventListener('click', () => recordModal.classList.add('open'));
}

if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
        investmentForm.reset();
        if (formAmountLabel) formAmountLabel.textContent = 'Principal Lump-Sum Amount (₹)';
        recordModal.classList.remove('open');
    });
}

// Dynamic form label text swap based on product selection
if (formTypeField) {
    formTypeField.addEventListener('change', (e) => {
        if (e.target.value === 'RD') {
            formAmountLabel.textContent = 'Monthly Installment Deposit Amount (₹)';
        } else {
            formAmountLabel.textContent = 'Principal Lump-Sum Amount (₹)';
        }
    });
}

// Form Submission Event Interception Engine
if (investmentForm) {
    investmentForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const type = document.getElementById('form-type').value;
        const amount = parseFloat(document.getElementById('form-amount').value);
        const rate = parseFloat(document.getElementById('form-rate').value);
        const tenure = parseFloat(document.getElementById('form-tenure').value);
        const date = document.getElementById('form-date').value;

        if (!amount || amount <= 0 || !rate || rate <= 0 || !tenure || tenure <= 0) {
            alert('❌ Please enter logical valid positive values across parameters.');
            return;
        }

        try {
            // Pointing directly to your running backend on Port 5001
            const response = await fetch('http://localhost:5001/api/investments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    userId: parseInt(userId), // 🌟 FIX 1: Swapped user_id for camelCase userId
                    type: type, 
                    principal: amount,        // 🌟 FIX 2: Swapped amount for principal to match backend
                    rate: rate, 
                    tenure: tenure, 
                    date: date 
                })
            });

            if (response.ok) {
                investmentForm.reset();
                if (formAmountLabel) formAmountLabel.textContent = 'Principal Lump-Sum Amount (₹)';
                recordModal.classList.remove('open');
                loadLedgerDataFromDB(); // Reload transaction values
            } else {
                const data = await response.json();
                alert(`❌ Record rejection failed: ${data.error || 'Server parsing error'}`);
            }
        } catch (err) {
            console.error('Submission error:', err);
            alert('🔌 Connection error. Ensure your backend server is live on port 5001.');
        }
    });
}

// Fetch user data records from PostgreSQL and compute totals
async function loadLedgerDataFromDB() {
    if (!ledgerTableBody) return;

    try {
        // Pointing cleanly to your active server running on port 5001
        const response = await fetch(`http://localhost:5001/api/investments/${userId}`);
        if (!response.ok) throw new Error('Database response data failure');

        const investments = await response.json();
        ledgerTableBody.innerHTML = '';

        let totalInvestedAcc = 0;
        let totalMaturityAcc = 0;

        if (investments.length === 0) {
            ledgerTableBody.innerHTML = `<tr><td colspan="7" class="empty-state"><div class="empty-state-icon">📭</div><p>No deposit records loaded. Add an asset to initialize portfolio.</p></td></tr>`;
            document.getElementById('total-invested').textContent = '₹0.00';
            document.getElementById('total-maturity').textContent = '₹0.00';
            return;
        }

        investments.forEach(asset => {
            // 🌟 FIX 3: Backend returns PostgreSQL schema column as 'principal'
            const principal = parseFloat(asset.principal); 
            const r = parseFloat(asset.rate) / 100;
            const t = parseFloat(asset.tenure);
            let maturityAmount = 0;
            let netInvested = principal;

            if (asset.type === 'FD') {
                maturityAmount = principal * Math.pow((1 + r / 4), (4 * t)); // Quarterly Compounding
                totalInvestedAcc += principal;
            } else if (asset.type === 'RD') {
                const totalMonths = t * 12;
                netInvested = principal * totalMonths;
                
                for (let i = 1; i <= totalMonths; i++) {
                    maturityAmount += principal * Math.pow((1 + r / 4), (4 * (totalMonths - i + 1) / 12));
                }
                totalInvestedAcc += netInvested;
            }

            totalMaturityAcc += maturityAmount;
            const formattedDate = new Date(asset.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><span class="product-badge badge-${asset.type.toLowerCase()}">${asset.type}</span></td>
                <td>${formattedDate}</td>
                <td>₹${principal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${asset.type === 'RD' ? '/mo' : ''}</td>
                <td>${asset.rate}%</td>
                <td>${asset.tenure} Yrs</td>
                <td style="font-weight:600; color:#0f172a;">₹${maturityAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                <td><button class="delete-btn" onclick="deleteInvestment(${asset.id})">🗑️ Delete</button></td>
            `;
            ledgerTableBody.appendChild(tr);
        });

        // Push computed results safely back to indicators
        document.getElementById('total-invested').textContent = `₹${totalInvestedAcc.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        document.getElementById('total-maturity').textContent = `₹${totalMaturityAcc.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    } catch (err) {
        console.error('Render loading error:', err);
        ledgerTableBody.innerHTML = `<tr><td colspan="7" class="empty-state" style="color:#ef4444;">Failed to sync portfolio records over active ports.</td></tr>`;
    }
}

// Purge individual item row from DB matching unique ID keys
window.deleteInvestment = async function(recordId) {
    if (confirm('Are you sure you want to remove this investment asset record from your ledger profile?')) {
        try {
            const response = await fetch(`http://localhost:5001/api/investments/${recordId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                loadLedgerDataFromDB();
            } else {
                alert('Server failed or rejected deletion process requests.');
            }
        } catch (err) {
            console.error('Deletion operation crash error:', err);
            alert('Communication breakdown occurred attempting deletion queries.');
        }
    }
};

// Map Navigation Links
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
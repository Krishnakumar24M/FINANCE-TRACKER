// =============================================
// EMAIL VALIDATION HELPERS
// =============================================

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// =============================================
// REAL-TIME VALIDATION VISUAL FEEDBACK
// =============================================

const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');

emailInput?.addEventListener('blur', (e) => {
    if (e.target.value && !isValidEmail(e.target.value)) {
        e.target.style.borderColor = '#ef4444';
    } else if (e.target.value) {
        e.target.style.borderColor = '#22c55e';
    }
});

// =============================================
// FORM SUBMISSION EVENT WORKFLOW
// =============================================

document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const loginBtn = document.getElementById('loginBtn');

    // Front-end Input Validation Safety Checks
    if (!email) {
        alert('❌ Please enter your email address');
        return;
    }

    if (!isValidEmail(email)) {
        alert('❌ Please enter a valid email address');
        return;
    }

    if (!password) {
        alert('❌ Please enter your password');
        return;
    }

    if (password.length < 6) {
        alert('❌ Password must be at least 6 characters long');
        return;
    }

    // Toggle button UI loading state
    loginBtn.disabled = true;
    loginBtn.textContent = '⏳ Signing in...';

    try {
        // Pointing cleanly to your running server on Port 5001
        const response = await fetch('http://localhost:5001/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            // Persist the user session variables locally
            localStorage.setItem('token', data.token);
            localStorage.setItem('userId', data.user.id);
            localStorage.setItem('username', data.user.username);
            localStorage.setItem('email', data.user.email);

            alert(`✅ Welcome back, ${data.user.username}!`);

            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        } else {
            alert(`❌ Login failed: ${data.error || 'Invalid credentials'}`);
            loginBtn.disabled = false;
            loginBtn.textContent = 'Sign In';
        }
    } catch (err) {
        console.error('Login connection error:', err);
        alert('🔌 Connection error. Please ensure your backend server is running on port 5001.');
        loginBtn.disabled = false;
        loginBtn.textContent = 'Sign In';
    }
});
// =============================================
// REAL-TIME VALIDATION AND INTERACTION LISTENERS
// =============================================

const usernameInput = document.getElementById('username');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');

usernameInput?.addEventListener('blur', (e) => {
    const val = e.target.value.trim();
    if (val && !FormValidator.validateUsername(val)) {
        FormValidator.showFieldError(e.target);
        e.target.style.borderColor = '#ef4444';
    } else if (val) {
        FormValidator.clearFieldError(e.target);
        e.target.style.borderColor = '#22c55e';
    }
});

emailInput?.addEventListener('blur', (e) => {
    const val = e.target.value.trim();
    if (val && !FormValidator.validateEmail(val)) {
        FormValidator.showFieldError(e.target);
        e.target.style.borderColor = '#ef4444';
    } else if (val) {
        FormValidator.clearFieldError(e.target);
        e.target.style.borderColor = '#22c55e';
    }
});

passwordInput?.addEventListener('blur', (e) => {
    const val = e.target.value;
    if (val && !FormValidator.validatePassword(val)) {
        FormValidator.showFieldError(e.target);
        e.target.style.borderColor = '#ef4444';
    } else if (val) {
        FormValidator.clearFieldError(e.target);
        e.target.style.borderColor = '#22c55e';
    }
});

// =============================================
// FORM SUBMISSION WORKFLOW HANDLER
// =============================================

document.getElementById('registerForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const usernameVal = usernameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const passwordVal = passwordInput.value;
    const registerBtn = document.getElementById('registerBtn');

    // Perform front-end validation safety checks
    if (!FormValidator.validateUsername(usernameVal)) {
        alert('❌ Username must be 3-20 characters (letters, numbers, - or _ only)');
        return;
    }

    if (!FormValidator.validateEmail(emailVal)) {
        alert('❌ Please enter a valid email address');
        return;
    }

    if (!FormValidator.validatePassword(passwordVal)) {
        alert('❌ Password must be at least 6 characters long');
        return;
    }

    // Toggle button to loading state
    registerBtn.disabled = true;
    registerBtn.textContent = '⏳ Creating Account...';

    try {
        // Pointing directly to your active server running on port 5001
        const response = await fetch('http://localhost:5001/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: usernameVal, email: emailVal, password: passwordVal })
        });

        const data = await response.json();

        if (response.ok) {
            alert('✅ Account created successfully! Redirecting to login...');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
        } else {
            alert(`❌ Registration failed: ${data.error || 'Unknown error'}`);
            registerBtn.disabled = false;
            registerBtn.textContent = 'Create Account';
        }
    } catch (err) {
        console.error('Registration communication error:', err);
        alert('🔌 Connection error. Please ensure your backend is listening on port 5001.');
        registerBtn.disabled = false;
        registerBtn.textContent = 'Create Account';
    }
});
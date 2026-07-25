/**
 * ============================================
 * UTILITY FUNCTIONS - Toast Notifications & Helpers
 * ============================================
 */

// Toast Notification System
const Toast = {
    container: null,

    init() {
        if (!this.container) {
            this.container = document.createElement('div');
            this.container.id = 'toast-container';
            this.container.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 9999;
                display: flex;
                flex-direction: column;
                gap: 10px;
                max-width: 400px;
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            `;
            document.body.appendChild(this.container);
        }
    },

    create(message, type = 'info', duration = 3000) {
        this.init();

        const colors = {
            success: { bg: '#d1fae5', text: '#065f46', border: '#22c55e' },
            error: { bg: '#fee2e2', text: '#7f1d1d', border: '#ef4444' },
            warning: { bg: '#fef3c7', text: '#78350f', border: '#f59e0b' },
            info: { bg: '#dbeafe', text: '#0c2340', border: '#3b82f6' }
        };

        const style = colors[type] || colors.info;

        const toast = document.createElement('div');
        toast.style.cssText = `
            background-color: ${style.bg};
            color: ${style.text};
            border: 2px solid ${style.border};
            border-radius: 6px;
            padding: 1rem 1.5rem;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            animation: slideIn 0.3s ease-out;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 1rem;
            min-width: 300px;
        `;

        const content = document.createElement('span');
        content.textContent = message;
        content.style.flex = '1';

        const closeBtn = document.createElement('button');
        closeBtn.innerHTML = '×';
        closeBtn.style.cssText = `
            background: none;
            border: none;
            color: ${style.text};
            font-size: 1.5rem;
            cursor: pointer;
            padding: 0;
            width: 24px;
            height: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
        `;

        closeBtn.onclick = () => {
            toast.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => toast.remove(), 300);
        };

        toast.appendChild(content);
        toast.appendChild(closeBtn);
        this.container.appendChild(toast);

        if (duration > 0) {
            setTimeout(() => {
                if (toast.parentElement) {
                    toast.style.animation = 'slideOut 0.3s ease-out';
                    setTimeout(() => toast.remove(), 300);
                }
            }, duration);
        }

        return toast;
    },

    success(message, duration = 3000) {
        return this.create(message, 'success', duration);
    },

    error(message, duration = 4000) {
        return this.create(message, 'error', duration);
    },

    warning(message, duration = 3500) {
        return this.create(message, 'warning', duration);
    },

    info(message, duration = 3000) {
        return this.create(message, 'info', duration);
    }
};

// Add CSS animations to document if not already present
if (!document.getElementById('toast-animations')) {
    const style = document.createElement('style');
    style.id = 'toast-animations';
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }

        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}

// Loading State Manager
const LoadingState = {
    show(buttonOrElement) {
        if (typeof buttonOrElement === 'string') {
            buttonOrElement = document.getElementById(buttonOrElement);
        }
        if (!buttonOrElement) return;

        buttonOrElement.disabled = true;
        buttonOrElement.dataset.originalText = buttonOrElement.textContent;
        buttonOrElement.innerHTML = '<span class="spinner"></span> Loading...';
        buttonOrElement.style.opacity = '0.7';
    },

    hide(buttonOrElement) {
        if (typeof buttonOrElement === 'string') {
            buttonOrElement = document.getElementById(buttonOrElement);
        }
        if (!buttonOrElement) return;

        buttonOrElement.disabled = false;
        buttonOrElement.textContent = buttonOrElement.dataset.originalText || 'Submit';
        buttonOrElement.style.opacity = '1';
    }
};

// Form Validation Helper
const FormValidator = {
    validateEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    },

    validatePassword(password) {
        return password.length >= 6;
    },

    validateUsername(username) {
        return username.length >= 3 && username.length <= 20;
    },

    validateAmount(amount) {
        return !isNaN(amount) && amount > 0;
    },

    showFieldError(input, message) {
        input.style.borderColor = '#ef4444';
        let errorEl = input.nextElementSibling;
        if (!errorEl || !errorEl.classList.contains('field-error')) {
            errorEl = document.createElement('small');
            errorEl.classList.add('field-error');
            errorEl.style.cssText = 'color: #ef4444; display: block; margin-top: 0.25rem; font-size: 0.875rem;';
            input.parentElement.insertBefore(errorEl, input.nextElementSibling);
        }
        errorEl.textContent = message;
    },

    clearFieldError(input) {
        input.style.borderColor = '';
        const errorEl = input.nextElementSibling;
        if (errorEl && errorEl.classList.contains('field-error')) {
            errorEl.remove();
        }
    }
};

// API Call Helper with Error Handling
const API = {
    async call(endpoint, options = {}) {
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json'
            }
        };

        const finalOptions = { ...defaultOptions, ...options };

        try {
            const response = await fetch(endpoint, finalOptions);
            const data = await response.json();

            if (!response.ok) {
                throw {
                    status: response.status,
                    message: data.error || 'An error occurred'
                };
            }

            return { success: true, data };
        } catch (error) {
            console.error('API Error:', error);
            return {
                success: false,
                error: error.message || 'Connection error. Ensure your server is running.'
            };
        }
    },

    get(endpoint) {
        return this.call(endpoint, { method: 'GET' });
    },

    post(endpoint, body) {
        return this.call(endpoint, {
            method: 'POST',
            body: JSON.stringify(body)
        });
    },

    delete(endpoint) {
        return this.call(endpoint, { method: 'DELETE' });
    }
};

// Session Manager
const SessionManager = {
    getToken() {
        return localStorage.getItem('token');
    },

    getUserId() {
        return localStorage.getItem('userId');
    },

    getUsername() {
        return localStorage.getItem('username');
    },

    setSession(token, userId, username) {
        localStorage.setItem('token', token);
        localStorage.setItem('userId', userId);
        localStorage.setItem('username', username);
    },

    clearSession() {
        localStorage.removeItem('token');
        localStorage.removeItem('userId');
        localStorage.removeItem('username');
        localStorage.removeItem('userSalary');
    },

    isAuthenticated() {
        return !!this.getToken() && !!this.getUserId();
    },

    requireAuth(redirectTo = 'index.html') {
        if (!this.isAuthenticated()) {
            Toast.warning('Please log in first');
            setTimeout(() => {
                window.location.href = redirectTo;
            }, 1500);
            return false;
        }
        return true;
    }
};

// Format Currency
function formatCurrency(amount, currency = '₹') {
    return currency + parseFloat(amount).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Format Date
function formatDate(dateString, format = 'en-IN') {
    return new Date(dateString).toLocaleDateString(format, {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
}

// Debounce Function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle Function
function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

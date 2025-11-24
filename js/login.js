// LabGuard 2.0 Login Page JavaScript

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    console.log('LabGuard 2.0 Login Page Initializing...');
    
    initializeVideoRotation();
    initializeLogin();
    checkExistingSession();
    
    console.log('LabGuard 2.0 Login Page Initialized Successfully!');
});

// Video Background Rotation
function initializeVideoRotation() {
    const videos = document.querySelectorAll('.bg-video');
    let currentVideo = 0;
    
    // Set first video as active
    if (videos.length > 0) {
        videos[0].classList.add('active');
    }
    
    // Rotate videos every 8 seconds
    setInterval(() => {
        if (videos.length > 1) {
            videos[currentVideo].classList.remove('active');
            currentVideo = (currentVideo + 1) % videos.length;
            videos[currentVideo].classList.add('active');
        }
    }, 8000);
}

// Check for existing session
function checkExistingSession() {
    const storedUser = localStorage.getItem('labguard_user');
    if (storedUser) {
        showToast('Already logged in! Redirecting...', 'success');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    }
}

// Login System
function initializeLogin() {
    const loginForm = document.getElementById('loginForm');
    const redirectPopup = document.getElementById('redirectPopup');
    const redirectOkBtn = document.getElementById('redirectOkBtn');

    // Login form submission (guarded)
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const usernameEl = document.getElementById('username');
            const passwordEl = document.getElementById('password');
            const rememberEl = document.getElementById('rememberMe');
            const username = usernameEl ? usernameEl.value.trim() : '';
            const password = passwordEl ? passwordEl.value : '';
            const rememberMe = rememberEl ? rememberEl.checked : false;

            // Validate inputs
            if (!username || !password) {
                showToast('Please fill in all fields', 'error');
                return;
            }

            // Show loading state
            const loginBtn = document.querySelector('.login-btn');
            const originalText = loginBtn ? loginBtn.innerHTML : '';
            if (loginBtn) {
                loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';
                loginBtn.disabled = true;
            }

            // Simulate authentication delay
            setTimeout(() => {
                // Simple authentication (in real app, this would be server-side)
                if (username === 'admin' && password === 'admin123') {
                    const currentUser = {
                        username: username,
                        role: 'admin',
                        loginTime: new Date().toISOString()
                    };

                    if (rememberMe) {
                        localStorage.setItem('labguard_user', JSON.stringify(currentUser));
                    } else {
                        sessionStorage.setItem('labguard_user', JSON.stringify(currentUser));
                    }

                    showToast('Login successful! Redirecting...', 'success');
                    setTimeout(() => {
                        window.location.href = 'dashboard.html';
                    }, 1500);
                } else {
                    showToast('Invalid credentials. Use admin/admin123', 'error');
                    if (loginBtn) {
                        loginBtn.innerHTML = originalText;
                        loginBtn.disabled = false;
                    }

                    // Add shake animation to form
                    const loginCard = document.querySelector('.login-card');
                    if (loginCard) {
                        loginCard.style.animation = 'shake 0.5s ease-in-out';
                        setTimeout(() => {
                            loginCard.style.animation = '';
                        }, 500);
                    }
                }
            }, 1000);
        });
    }

    // Redirect popup handler (guarded)
    if (redirectOkBtn) {
        redirectOkBtn.addEventListener('click', function() {
            window.location.href = 'dashboard.html';
        });
    }

    // Auto redirect after 3 seconds
    function autoRedirect() {
        setTimeout(() => {
            if (redirectPopup && !redirectPopup.classList.contains('hidden')) {
                window.location.href = 'dashboard.html';
            }
        }, 3000);
    }

    function showSuccessPopup() {
        if (redirectPopup) {
            redirectPopup.classList.remove('hidden');
            autoRedirect();
        }
    }
}

// Toast Notification System
function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icon = getToastIcon(type);
    toast.innerHTML = `
        <i class="fas ${icon}"></i>
        <span>${message}</span>
        <button class="toast-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    toastContainer.appendChild(toast);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (toast.parentElement) {
            toast.remove();
        }
    }, 5000);
    
    // Add entrance animation
    setTimeout(() => {
        toast.classList.add('show');
    }, 100);
}

function getToastIcon(type) {
    switch (type) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-exclamation-circle';
        case 'warning': return 'fa-exclamation-triangle';
        default: return 'fa-info-circle';
    }
}

// Add CSS for toast and shake animations
const style = document.createElement('style');
style.textContent = `
    .toast {
        background: white;
        border-radius: 12px;
        padding: 1rem;
        margin-bottom: 1rem;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        display: flex;
        align-items: center;
        gap: 0.75rem;
        min-width: 300px;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        border-left: 4px solid;
    }
    
    .toast.show {
        transform: translateX(0);
    }
    
    .toast-success {
        border-left-color: #10b981;
        color: #059669;
    }
    
    .toast-error {
        border-left-color: #ef4444;
        color: #dc2626;
    }
    
    .toast-warning {
        border-left-color: #f59e0b;
        color: #d97706;
    }
    
    .toast-info {
        border-left-color: #2563eb;
        color: #1d4ed8;
    }
    
    .toast-close {
        background: none;
        border: none;
        cursor: pointer;
        margin-left: auto;
        padding: 0.25rem;
        border-radius: 4px;
        transition: background 0.2s ease;
    }
    
    .toast-close:hover {
        background: rgba(0, 0, 0, 0.1);
    }
    
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
    }
`;
document.head.appendChild(style);

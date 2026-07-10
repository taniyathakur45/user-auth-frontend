document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const loginBox = document.getElementById('login-box');
    const signupBox = document.getElementById('signup-box');
    const showSignupBtn = document.getElementById('show-signup');
    const showLoginBtn = document.getElementById('show-login');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const loadingOverlay = document.getElementById('loading-overlay');
    const loadingText = document.getElementById('loading-text');
    const toastContainer = document.getElementById('toast-container');

    // API Base URL — always use relative paths.
    // In dev: Vite proxy forwards /api/* to the backend (works on any port).
    // In prod: Backend serves the built frontend, so same-origin requests work natively.
    const API_BASE = '';

    // Toggle forms
    showSignupBtn.addEventListener('click', () => {
        loginBox.classList.add('hidden');
        signupBox.classList.remove('hidden');
    });

    showLoginBtn.addEventListener('click', () => {
        signupBox.classList.add('hidden');
        loginBox.classList.remove('hidden');
    });

    // Loading overlay controls
    function showLoading(text) {
        loadingText.textContent = text;
        loadingOverlay.classList.remove('hidden');
        void loadingOverlay.offsetWidth;
        loadingOverlay.classList.remove('opacity-0');
    }

    function hideLoading() {
        loadingOverlay.classList.add('opacity-0');
        setTimeout(() => {
            loadingOverlay.classList.add('hidden');
        }, 300);
    }

    // Toast Notification System
    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        let bgStyle = '';
        let borderStyle = '';
        let iconSvg = '';

        if (type === 'success') {
            borderStyle = 'border-emerald-500/30';
            bgStyle = 'bg-slate-900/90 border-l-4 border-l-emerald-500';
            iconSvg = `
                <svg class="w-5 h-5 text-emerald-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            `;
        } else if (type === 'error') {
            borderStyle = 'border-red-500/30';
            bgStyle = 'bg-slate-900/90 border-l-4 border-l-red-500';
            iconSvg = `
                <svg class="w-5 h-5 text-red-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            `;
        } else {
            borderStyle = 'border-blue-500/30';
            bgStyle = 'bg-slate-900/90 border-l-4 border-l-blue-500';
            iconSvg = `
                <svg class="w-5 h-5 text-blue-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            `;
        }

        toast.className = `flex items-center gap-3 p-4 rounded-xl shadow-2xl text-slate-100 transform translate-y-2 opacity-0 transition-all duration-300 ease-out ${bgStyle} ${borderStyle}`;
        toast.innerHTML = `
            ${iconSvg}
            <div class="flex-grow font-medium">${message}</div>
            <button class="text-slate-400 hover:text-slate-200 focus:outline-none ml-2">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
        `;

        toastContainer.appendChild(toast);

        requestAnimationFrame(() => {
            toast.classList.remove('translate-y-2', 'opacity-0');
        });

        toast.querySelector('button').addEventListener('click', () => {
            removeToast(toast);
        });

        const autoTimeout = setTimeout(() => {
            removeToast(toast);
        }, 4000);

        function removeToast(el) {
            el.classList.add('translate-y-[-8px]', 'opacity-0');
            setTimeout(() => {
                el.remove();
            }, 300);
            clearTimeout(autoTimeout);
        }
    }

    // Handle Login Submit
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const loginIdentifier = document.getElementById('login-identifier').value.trim();
        const password = document.getElementById('login-password').value;

        if (!loginIdentifier || !password) {
            showToast('Please fill in all fields.', 'error');
            return;
        }

        showLoading('Authenticating credentials...');

        try {
            const response = await fetch(`${API_BASE}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include', // Crucial for cross-origin cookie setting
                body: JSON.stringify({ loginIdentifier, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Login failed.');
            }

            hideLoading();
            showToast(data.message || 'Logged in successfully!', 'success');
            
            setTimeout(() => {
                window.location.href = '/dashboard.html';
            }, 1200);

        } catch (error) {
            hideLoading();
            showToast(error.message, 'error');
        }
    });

    // Handle Signup Submit
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('signup-username').value.trim();
        const email = document.getElementById('signup-email').value.trim();
        const password = document.getElementById('signup-password').value;

        if (!username || !email || !password) {
            showToast('Please fill in all fields.', 'error');
            return;
        }

        showLoading('Creating secure account...');

        try {
            const response = await fetch(`${API_BASE}/api/auth/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ username, email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Registration failed.');
            }

            hideLoading();
            showToast(data.message || 'Signed up successfully!', 'success');
            
            signupForm.reset();
            setTimeout(() => {
                signupBox.classList.add('hidden');
                loginBox.classList.remove('hidden');
                document.getElementById('login-identifier').value = email;
            }, 1500);

        } catch (error) {
            hideLoading();
            showToast(error.message, 'error');
        }
    });

    // Check for message params (e.g. from logout or expired session redirects)
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('logout')) {
        showToast('Logged out successfully!', 'success');
        window.history.replaceState({}, document.title, window.location.pathname);
    } else if (urlParams.has('session')) {
        if (urlParams.get('session') === 'expired') {
            showToast('Session expired. Please log in again.', 'error');
        }
        window.history.replaceState({}, document.title, window.location.pathname);
    }
});

document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const dashboardContent = document.getElementById('dashboard-content');
    const usernameDisplay = document.getElementById('username-display');
    const detailUsername = document.getElementById('detail-username');
    const detailEmail = document.getElementById('detail-email');
    const detailId = document.getElementById('detail-id');
    const expiryTimer = document.getElementById('expiry-timer');
    const timerDot = document.getElementById('timer-dot');
    const logoutBtn = document.getElementById('logout-btn');
    const loadingOverlay = document.getElementById('loading-overlay');
    const loadingText = document.getElementById('loading-text');
    const toastContainer = document.getElementById('toast-container');

    let timerInterval = null;

    // API Base URL — always use relative paths.
    // Vite proxy forwards /api/* to the backend on any port during dev.
    // In prod, backend serves the built frontend at the same origin.
    const API_BASE = '';

    // Loading overlay controls
    function showLoading(text) {
        loadingText.textContent = text;
        loadingOverlay.classList.remove('hidden');
        void loadingOverlay.offsetWidth;
        loadingOverlay.classList.remove('opacity-0');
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

    // Initialize Dashboard Profile Details
    async function checkAuth() {
        showLoading('Securing session...');
        try {
            const response = await fetch(`${API_BASE}/api/auth/me`, {
                credentials: 'include' // Send cookie token
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unauthorized access.');
            }

            // Populate dashboard user info
            usernameDisplay.textContent = data.user.username;
            detailUsername.textContent = data.user.username;
            detailEmail.textContent = data.user.email;
            detailId.textContent = data.user.userId;

            // Make dashboard visible
            dashboardContent.classList.remove('hidden');
            document.getElementById('loading-overlay').classList.add('opacity-0');
            setTimeout(() => {
                document.getElementById('loading-overlay').classList.add('hidden');
            }, 300);

            // Start countdown timer using JWT expiration epoch
            if (data.exp) {
                startExpiryTimer(data.exp);
            }

        } catch (error) {
            document.getElementById('loading-overlay').classList.add('opacity-0');
            setTimeout(() => {
                document.getElementById('loading-overlay').classList.add('hidden');
            }, 300);
            window.location.href = '/index.html?session=expired';
        }
    }

    // Session Expiration Countdown Timer
    function startExpiryTimer(expiryEpochSeconds) {
        if (timerInterval) clearInterval(timerInterval);

        function updateTimer() {
            const now = Math.floor(Date.now() / 1000);
            const remaining = expiryEpochSeconds - now;

            if (remaining <= 0) {
                clearInterval(timerInterval);
                expiryTimer.textContent = '00:00';
                timerDot.className = 'w-2.5 h-2.5 rounded-full bg-red-500 animate-ping';
                showLoading('Session expired. Logging out...');
                
                setTimeout(() => {
                    window.location.href = '/index.html?session=expired';
                }, 1500);
                return;
            }

            // Format as MM:SS
            const minutes = Math.floor(remaining / 60);
            const seconds = remaining % 60;
            const displayMin = String(minutes).padStart(2, '0');
            const displaySec = String(seconds).padStart(2, '0');
            expiryTimer.textContent = `${displayMin}:${displaySec}`;

            // Style timer based on remaining time urgency
            if (remaining < 60) {
                expiryTimer.className = 'font-semibold text-red-500 font-mono animate-pulse';
                timerDot.className = 'w-2.5 h-2.5 rounded-full bg-red-500 animate-ping';
            } else if (remaining < 180) {
                expiryTimer.className = 'font-semibold text-amber-500 font-mono';
                timerDot.className = 'w-2.5 h-2.5 rounded-full bg-amber-500';
            } else {
                expiryTimer.className = 'font-semibold text-cyan-400 font-mono';
                timerDot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse';
            }
        }

        updateTimer();
        timerInterval = setInterval(updateTimer, 1000);
    }

    // Handle Manual Logout
    logoutBtn.addEventListener('click', async () => {
        showLoading('Terminating secure session...');
        try {
            const response = await fetch(`${API_BASE}/api/auth/logout`, {
                method: 'POST',
                credentials: 'include' // Clear HTTP-only cookie
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Logout failed.');
            }

            setTimeout(() => {
                document.getElementById('loading-overlay').classList.add('opacity-0');
                setTimeout(() => {
                    document.getElementById('loading-overlay').classList.add('hidden');
                }, 300);
                window.location.href = '/index.html?logout=success';
            }, 1000);

        } catch (error) {
            document.getElementById('loading-overlay').classList.add('opacity-0');
            setTimeout(() => {
                document.getElementById('loading-overlay').classList.add('hidden');
            }, 300);
            showToast(error.message, 'error');
        }
    });

    // Check auth on load
    checkAuth();
});

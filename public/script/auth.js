document.addEventListener('DOMContentLoaded', () => {
    // Auth Check: Redirect to login if token is missing and we're not on login/register pages
    const path = window.location.pathname;
    const isAuthPage = path.includes('login') || path.includes('register') || path === '/';
    const token = localStorage.getItem('token');

    if (!token && !isAuthPage) {
        window.location.href = 'login.html';
        return;
    }

    // Populate username if element exists
    const usernameElement = document.getElementById('username');
    const storedUsername = localStorage.getItem('username');
    if (usernameElement && storedUsername) {
        usernameElement.textContent = storedUsername;
    }

    // Login Form Handler
    const loginForm = document.getElementById('loginForm');
    const loginError = document.getElementById('errorMessage');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            loginError.style.display = 'none';

            const employeeId = document.getElementById('employeeId').value.trim();
            const password = document.getElementById('password').value;

            try {
                const res = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ employeeId, password }),
                });

                const data = await res.json();
                if (res.ok) {
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('username', data.employee.name);
                    localStorage.setItem('employeeId', data.employee.employeeId);
                    window.location.href = 'dashboard.html';
                } else {
                    loginError.textContent = data.msg || 'Login failed';
                    loginError.style.display = 'block';
                }
            } catch (error) {
                loginError.textContent = 'Server Error. Please try again later.';
                loginError.style.display = 'block';
            }
        });
    }

    // Register Form Handler
    const registerForm = document.getElementById('registerForm');
    const registerError = document.getElementById('errorMessage');
    const registerSuccess = document.getElementById('successMessage');

    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (registerError) registerError.style.display = 'none';
            if (registerSuccess) registerSuccess.style.display = 'none';

            const name = document.getElementById('name').value.trim();
            const employeeId = document.getElementById('employeeId').value.trim();
            const role = document.getElementById('role').value;
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;

            try {
                const res = await fetch('/api/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, employeeId, role, email, password })
                });

                const data = await res.json();
                if (res.ok) {
                    registerSuccess.textContent = 'Registration Successful! Redirecting to login...';
                    registerSuccess.style.display = 'block';
                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 2000);
                } else {
                    registerError.textContent = data.error || data.msg || 'Registration failed';
                    registerError.style.display = 'block';
                }
            } catch (error) {
                registerError.textContent = 'Server Error. Please try again later.';
                registerError.style.display = 'block';
            }
        });
    }

    // Logout Handler
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.clear();
            window.location.href = 'login.html';
        });
    }
});

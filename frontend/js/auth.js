/**
 * Authentication Module
 * Now connected to backend (Node.js + MySQL)
 */

// Storage keys (only for session)
const STORAGE_KEY_CURRENT_USER = 'canteen_current_user';
const STORAGE_KEY_CURRENT_ROLE = 'canteen_current_role';

/* ===========================
   SIGNUP
=========================== */

if (document.getElementById('signupForm')) {
    document.getElementById('signupForm').addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData(e.target);
        const name = formData.get('name');
        const email = formData.get('email');
        const password = formData.get('password');
        const confirmPassword = formData.get('confirmPassword');
        const role = formData.get('role');

        const errorDiv = document.getElementById('errorMessage');

        if (!role) {
            errorDiv.textContent = 'Please select a role';
            errorDiv.classList.add('show');
            return;
        }

        if (password !== confirmPassword) {
            errorDiv.textContent = 'Passwords do not match';
            errorDiv.classList.add('show');
            return;
        }

        try {
            const response = await fetch("http://localhost:5000/signup", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    email,
                    password,
                    role
                })
            });

            const data = await response.json();

            if (response.ok) {
                alert("Account created successfully! Please login.");
                window.location.href = "login.html?role=" + role;
            } else {
                errorDiv.textContent = data.message;
                errorDiv.classList.add('show');
            }

        } catch (error) {
            console.error(error);
            errorDiv.textContent = "Server error. Try again.";
            errorDiv.classList.add('show');
        }
    });
}

/* ===========================
   LOGIN
=========================== */

if (document.getElementById('loginForm')) {
    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData(e.target);
        const email = formData.get('email');
        const password = formData.get('password');
        const role = formData.get('role');

        const errorDiv = document.getElementById('errorMessage');

        if (!role) {
            errorDiv.textContent = 'Please select a role';
            errorDiv.classList.add('show');
            return;
        }

        try {
            const response = await fetch("http://localhost:5000/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password,
                    role
                })
            });

            const data = await response.json();

            if (response.ok) {
                // Save logged-in user
                localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(data.user));
                localStorage.setItem(STORAGE_KEY_CURRENT_ROLE, role);

                // Redirect
                if (role === 'user') {
                    window.location.href = 'user-dashboard.html';
                } else {
                    window.location.href = 'manager-dashboard.html';
                }
            } else {
                errorDiv.textContent = data.message;
                errorDiv.classList.add('show');
            }

        } catch (error) {
            console.error(error);
            errorDiv.textContent = "Server error. Try again.";
            errorDiv.classList.add('show');
        }
    });
}

/* ===========================
   LOGOUT
=========================== */

function logout() {
    localStorage.removeItem(STORAGE_KEY_CURRENT_USER);
    localStorage.removeItem(STORAGE_KEY_CURRENT_ROLE);
    window.location.href = "login.html";
}

/* ===========================
   SESSION HELPERS
=========================== */

function isAuthenticated() {
    return localStorage.getItem(STORAGE_KEY_CURRENT_USER) !== null;
}

function getCurrentUser() {
    const user = localStorage.getItem(STORAGE_KEY_CURRENT_USER);
    return user ? JSON.parse(user) : null;
}

function getCurrentRole() {
    return localStorage.getItem(STORAGE_KEY_CURRENT_ROLE);
}
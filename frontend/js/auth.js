/**
 * Authentication Module
 * Handles user login, signup, and session management using localStorage
 */

// Storage keys
const STORAGE_KEY_USERS = 'canteen_users';
const STORAGE_KEY_CURRENT_USER = 'canteen_current_user';
const STORAGE_KEY_CURRENT_ROLE = 'canteen_current_role';

/**
 * Initialize default users if storage is empty
 */
function initializeUsers() {
    if (!localStorage.getItem(STORAGE_KEY_USERS)) {
        const defaultUsers = [
            {
                id: '1',
                name: 'Admin Manager',
                email: 'manager@canteen.com',
                password: 'manager123',
                role: 'manager'
            },
            {
                id: '2',
                name: 'Test User',
                email: 'user@canteen.com',
                password: 'user123',
                role: 'user'
            }
        ];
        localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(defaultUsers));
    }
}

/**
 * Get all users from localStorage
 */
function getUsers() {
    initializeUsers();
    const users = localStorage.getItem(STORAGE_KEY_USERS);
    return users ? JSON.parse(users) : [];
}

/**
 * Save users to localStorage
 */
function saveUsers(users) {
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
}

/**
 * Generate unique ID for new users
 */
function generateUserId() {
    const users = getUsers();
    return users.length > 0 ? String(Math.max(...users.map(u => parseInt(u.id))) + 1) : '1';
}

/**
 * Sign up a new user
 */
function signup(name, email, password, role) {
    const users = getUsers();
    
    // Check if email already exists
    if (users.some(user => user.email === email)) {
        return { success: false, message: 'Email already registered' };
    }

    // Validate password length
    if (password.length < 6) {
        return { success: false, message: 'Password must be at least 6 characters' };
    }

    // Create new user
    const newUser = {
        id: generateUserId(),
        name: name,
        email: email,
        password: password,
        role: role
    };

    users.push(newUser);
    saveUsers(users);

    return { success: true, message: 'Account created successfully' };
}

/**
 * Login user
 */
function login(email, password, role) {
    const users = getUsers();
    
    // Find user by email and role
    const user = users.find(u => u.email === email && u.role === role);
    
    if (!user) {
        return { success: false, message: 'Invalid email or role' };
    }

    if (user.password !== password) {
        return { success: false, message: 'Invalid password' };
    }

    // Store current user and role
    localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(user));
    localStorage.setItem(STORAGE_KEY_CURRENT_ROLE, role);

    return { success: true, user: user };
}

/**
 * Logout user
 */
function logout() {
    localStorage.removeItem(STORAGE_KEY_CURRENT_USER);
    localStorage.removeItem(STORAGE_KEY_CURRENT_ROLE);
}

/**
 * Check if user is authenticated
 */
function isAuthenticated() {
    return localStorage.getItem(STORAGE_KEY_CURRENT_USER) !== null;
}

/**
 * Get current logged-in user
 */
function getCurrentUser() {
    const user = localStorage.getItem(STORAGE_KEY_CURRENT_USER);
    return user ? JSON.parse(user) : null;
}

/**
 * Get current user role
 */
function getCurrentRole() {
    return localStorage.getItem(STORAGE_KEY_CURRENT_ROLE);
}

// Initialize users on load
initializeUsers();

// Handle login form submission
if (document.getElementById('loginForm')) {
    document.getElementById('loginForm').addEventListener('submit', (e) => {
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

        const result = login(email, password, role);
        
        if (result.success) {
            // Redirect based on role
            if (role === 'user') {
                window.location.href = 'user-dashboard.html';
            } else if (role === 'manager') {
                window.location.href = 'manager-dashboard.html';
            }
        } else {
            errorDiv.textContent = result.message;
            errorDiv.classList.add('show');
        }
    });
}

// Handle signup form submission
if (document.getElementById('signupForm')) {
    document.getElementById('signupForm').addEventListener('submit', (e) => {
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

        const result = signup(name, email, password, role);
        
        if (result.success) {
            alert('Account created successfully! Please login.');
            window.location.href = 'login.html?role=' + role;
        } else {
            errorDiv.textContent = result.message;
            errorDiv.classList.add('show');
        }
    });
}

// Helper function to show messages
function showMessage(elementId, text, isSuccess = false) {
    const el = document.getElementById(elementId);
    el.textContent = text;
    el.style.display = 'block';
    el.className = isSuccess ? 'success-msg' : 'error-msg';
    if (isSuccess) el.style.color = 'var(--green)';
    else el.style.color = '#dc3545';
}

// --- REGISTRATION LOGIC ---
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault(); 
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const role = document.getElementById('role') ? document.getElementById('role').value : 'reader';
        
        showMessage('messageBox', 'Registering...', true);

        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password, role }) // FIXED: Send name and role
            });
            const data = await response.json();

            if (response.ok) {
                showMessage('messageBox', 'Success! Redirecting to login...', true);
                setTimeout(() => window.location.href = 'login.html', 1500);
            } else {
                showMessage('messageBox', data.message);
            }
        } catch (err) {
            showMessage('messageBox', 'Server error. Please try again.');
        }
    });
}

// --- LOGIN LOGIC ---
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        showMessage('messageBox', 'Logging in...', true);

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();

            if (response.ok) {
                // Save the token and user object
                localStorage.setItem('ssdl_token', data.token);
                localStorage.setItem('ssdl_user', JSON.stringify(data.user)); // Now includes name
                
                showMessage('messageBox', 'Login successful! Redirecting...', true);
                setTimeout(() => window.location.href = '/index.html', 1000);
            } else {
                showMessage('messageBox', data.message);
            }
        } catch (err) {
            showMessage('messageBox', 'Server error. Please try again.');
        }
    });
}
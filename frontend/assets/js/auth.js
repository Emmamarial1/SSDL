document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const messageBox = document.getElementById('messageBox');

    // Helper to show messages
    function showMessage(msg, isError = true) {
        if (!messageBox) return alert(msg);
        messageBox.style.display = 'block';
        messageBox.style.color = isError ? '#dc3545' : '#28a745';
        messageBox.textContent = msg;
    }

    // --- Handle Login ---
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = document.getElementById('submitBtn');
            const originalText = submitBtn.textContent;
            
            submitBtn.disabled = true;
            submitBtn.textContent = 'Signing in...';
            if (messageBox) messageBox.style.display = 'none';

            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            try {
                const res = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                const data = await res.json();

                if (res.ok) {
                    localStorage.setItem('ssdl_token', data.token);
                    localStorage.setItem('ssdl_user', JSON.stringify(data.user));
                    
                    showMessage('Login successful! Redirecting...', false);
                    setTimeout(() => window.location.href = '/index.html', 800);
                } else {
                    showMessage(data.message || 'Login failed');
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalText;
                }
            } catch (err) {
                console.error(err);
                showMessage('Network error. Please try again.');
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        });
    }

    // --- Handle Register ---
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = document.getElementById('submitBtn');
            const originalText = submitBtn.textContent;

            submitBtn.disabled = true;
            submitBtn.textContent = 'Creating account...';
            if (messageBox) messageBox.style.display = 'none';

            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const role = document.getElementById('role').value;

            try {
                const res = await fetch('/api/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, password, role })
                });
                const data = await res.json();

                if (res.ok) {
                    localStorage.setItem('ssdl_token', data.token);
                    localStorage.setItem('ssdl_user', JSON.stringify(data.user));
                    
                    showMessage('Account created! Redirecting...', false);
                    setTimeout(() => window.location.href = '/index.html', 800);
                } else {
                    showMessage(data.message || 'Registration failed');
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalText;
                }
            } catch (err) {
                console.error(err);
                showMessage('Network error. Please try again.');
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        });
    }
});
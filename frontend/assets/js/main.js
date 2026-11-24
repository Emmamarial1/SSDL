document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('ssdl_token');
    const role = localStorage.getItem('ssdl_role');
    
    // Find the navigation element
    const nav = document.querySelector('.site-header nav');
    if (!nav) return;

    if (token) {
        // User is logged in
        let navHTML = `
            <a href="/library.html">Library</a>
            <a href="/reader-dashboard/favourites.html">My Favourites</a>
        `;

        // If they are an admin, show the admin dashboard link
        if (role === 'admin' || role === 'owner') {
            navHTML += `<a href="/admin/dashboard.html">Admin Dashboard</a>`;
        }

        // Add Logout button
        navHTML += `<a href="#" onclick="logoutUser()" style="color: var(--gold); font-weight: bold;">Logout</a>`;
        
        nav.innerHTML = navHTML;

    } else {
        // User is logged out
        nav.innerHTML = `
            <a href="/library.html">Library</a>
            <a href="/about.html">About</a>
            <a href="/auth/login.html">Login</a>
            <a href="/auth/register.html" style="color: var(--gold); font-weight: bold;">Register</a>
        `;
    }
});

// Global logout function
function logoutUser() {
    localStorage.removeItem('ssdl_token');
    localStorage.removeItem('ssdl_role');
    window.location.href = '/index.html';
}
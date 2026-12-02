document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('ssdl_token');
    if (!token) {
        window.location.href = '/auth/login.html';
        return;
    }

    // Define headers for all requests
    const authHeaders = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    };

    const tableBody = document.getElementById('usersTableBody');
    const searchInput = document.getElementById('searchInput');
    let allUsers = [];

    // 1. Fetch Users
    async function loadUsers() {
        try {
            // ADDED HEADERS HERE
            const res = await fetch('/api/admin/users', { headers: authHeaders });
            if (!res.ok) throw new Error("Auth failed");
            
            allUsers = await res.json();
            renderTable(allUsers);
        } catch (err) {
            console.error(err);
            tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: red;">Error loading users (or unauthorized).</td></tr>';
        }
    }

    // ... (Keep renderTable and Search logic the same) ...

    // 4. Update Role
    window.updateRole = async (id, newRole) => {
        try {
            // ADDED HEADERS HERE
            const res = await fetch(`/api/admin/users/${id}/role`, {
                method: 'PUT',
                headers: authHeaders,
                body: JSON.stringify({ role: newRole })
            });
            if (res.ok) {
                const user = allUsers.find(u => u.id === id);
                if (user) user.role = newRole;
                renderTable(allUsers.filter(u => u.name.toLowerCase().includes(searchInput.value.toLowerCase())));
            } else {
                alert('Failed to update role.');
                loadUsers(); 
            }
        } catch (err) { console.error(err); }
    };

    // 5. Delete User
    window.deleteUser = async (id, name) => {
        if (!confirm(`Are you sure you want to permanently delete ${name}?`)) return;
        
        try {
            // ADDED HEADERS HERE
            const res = await fetch(`/api/admin/users/${id}`, { 
                method: 'DELETE',
                headers: authHeaders
            });
            if (res.ok) {
                allUsers = allUsers.filter(u => u.id !== id);
                renderTable(allUsers);
            } else {
                alert('Failed to delete user.');
            }
        } catch (err) { console.error(err); }
    };

    // Initial Load
    loadUsers();
});
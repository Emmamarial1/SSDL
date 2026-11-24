const token = localStorage.getItem('ssdl_token');
if (!token) {
    window.location.href = '../auth/login.html';
}

async function loadFavorites() {
    const grid = document.getElementById('favoritesGrid');
    
    try {
        const response = await fetch('/api/favorites', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();

        if (!response.ok) throw new Error(data.message);

        if (data.length === 0) {
            grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--muted);">You haven\'t saved any books yet.</p>';
            return;
        }

        grid.innerHTML = data.map(book => `
            <div class="book-card" id="book-${book.id}">
                <h3>${book.title}</h3>
                <p style="color: var(--muted); font-size: 0.9rem; margin-bottom: 1.5rem;">${book.description || 'No description.'}</p>
                <a href="../reader/read.html?id=${book.id}" class="btn-read">Read</a>
                <button class="btn-remove" onclick="removeFavorite(${book.id})">Remove</button>
            </div>
        `).join('');

    } catch (err) {
        console.error(err);
        grid.innerHTML = '<p style="color: red;">Error loading favorites.</p>';
    }
}

async function removeFavorite(id) {
    try {
        await fetch(`/api/favorites/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        // Remove the book from the screen immediately
        document.getElementById(`book-${id}`).remove();
        
    } catch (err) {
        console.error(err);
    }
}

function logout() {
    localStorage.removeItem('ssdl_token');
    localStorage.removeItem('ssdl_role');
    window.location.href = '../index.html';
}

document.addEventListener('DOMContentLoaded', loadFavorites);
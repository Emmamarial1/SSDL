async function loadLibrary(searchQuery = '') {
    const grid = document.getElementById('libraryGrid');
    const token = localStorage.getItem('ssdl_token');
    
    // Show loading state
    grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--muted);">Loading...</p>';

    try {
        const url = searchQuery ? `/api/publications?search=${encodeURIComponent(searchQuery)}` : '/api/publications';
        const response = await fetch(url);
        const data = await response.json();

        if (data.length === 0) {
            grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--muted);">No publications found.</p>';
            return;
        }

        grid.innerHTML = data.map(book => `
            <div class="book-card">
                <h3>${book.title}</h3>
                <p>${book.description || 'No description provided.'}</p>
                <a href="reader/read.html?id=${book.id}" class="btn-read" style="background: var(--gold); color: var(--navy); text-decoration: none; padding: 0.5rem 1rem; border-radius: 4px; font-weight: bold; display: inline-block;">Read Book</a>
                ${token ? `<button onclick="saveFavorite(${book.id})" style="margin-left: 0.5rem; padding: 0.5rem 1rem; background: var(--navy); color: white; border: none; border-radius: 4px; cursor: pointer;">Save</button>` : ''}
            </div>
        `).join('');

    } catch (err) {
        console.error(err);
        grid.innerHTML = '<p style="color: red;">Error loading library.</p>';
    }
}

async function saveFavorite(id) {
    const token = localStorage.getItem('ssdl_token');
    try {
        const response = await fetch('/api/favorites', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify({ publication_id: id })
        });

        if (response.ok) {
            alert("Saved to your favourites!");
        } else {
            alert("Could not save. Try logging in again.");
        }
    } catch (err) {
        console.error(err);
    }
}

// Load initial library
document.addEventListener('DOMContentLoaded', () => {
    loadLibrary();

    // Handle search form submission
    const searchForm = document.getElementById('searchForm');
    if (searchForm) {
        searchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const query = document.getElementById('searchInput').value.trim();
            loadLibrary(query);
        });
    }
});
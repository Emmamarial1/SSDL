async function loadLibrary() {
    const grid = document.getElementById('libraryGrid');
    
    try {
        const response = await fetch('/api/publications');
        const data = await response.json();

        // Prevent the .map() crash if the server returns an error
        if (!response.ok || !Array.isArray(data)) {
            console.error("Server error or invalid data:", data);
            grid.innerHTML = '<p style="color: red;">Error loading library. Check console.</p>';
            return;
        }

        if (data.length === 0) {
            grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--muted);">No publications found in the library yet.</p>';
            return;
        }

        grid.innerHTML = data.map(book => `
            <div class="book-card">
                <h3>${book.title}</h3>
                <p>${book.description || 'No description provided.'}</p>
                <a href="reader/read.html?id=${book.id}" class="btn-read">Read Book</a>
            </div>
        `).join('');

    } catch (err) {
        console.error(err);
        grid.innerHTML = '<p style="color: red;">Network error loading library.</p>';
    }
}

document.addEventListener('DOMContentLoaded', loadLibrary);
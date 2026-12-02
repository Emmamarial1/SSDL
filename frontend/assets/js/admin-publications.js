document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('ssdl_token');
    if (!token) {
        window.location.href = '/auth/login.html';
        return;
    }

    const authHeaders = { 'Authorization': `Bearer ${token}` };
    const tableBody = document.getElementById('publicationsTableBody');
    const searchInput = document.getElementById('searchInput');
    let allPublications = [];

    // 1. Fetch Publications
    async function loadPublications() {
        try {
            const res = await fetch('/api/admin/publications', { headers: authHeaders });
            if (!res.ok) throw new Error("Auth failed");
            
            allPublications = await res.json();
            renderTable(allPublications);
        } catch (err) {
            console.error(err);
            tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: red;">Error loading publications.</td></tr>';
        }
    }

    // 2. Render Table
    function renderTable(books) {
        if (!books.length) {
            tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--muted); padding: 2rem;">No publications found.</td></tr>';
            return;
        }

        tableBody.innerHTML = books.map(book => {
            const date = new Date(book.created_at).toLocaleDateString();
            
            // Badge styling based on status
            let badgeStyle = 'background: #e2e8f0; color: #475569;'; // Default
            if (book.status === 'approved') badgeStyle = 'background: rgba(49, 91, 72, 0.1); color: #315b48; border: 1px solid rgba(49, 91, 72, 0.2);';
            if (book.status === 'pending') badgeStyle = 'background: rgba(240, 173, 78, 0.1); color: #d39e00; border: 1px solid rgba(240, 173, 78, 0.3);';
            if (book.status === 'rejected') badgeStyle = 'background: rgba(220, 53, 69, 0.1); color: #dc3545; border: 1px solid rgba(220, 53, 69, 0.2);';

            return `
                <tr>
                    <td>
                        <div style="font-weight: 600; color: var(--navy); margin-bottom: 0.2rem;">${book.title}</div>
                        <div style="font-size: 0.75rem; color: var(--muted);">By ${book.author || 'Unknown'}</div>
                    </td>
                    <td style="color: var(--muted); font-size: 0.85rem;">${book.category_name || 'General'}</td>
                    <td>
                        <span style="padding: 0.2rem 0.6rem; border-radius: 50px; font-size: 0.7rem; font-weight: 700; text-transform: capitalize; ${badgeStyle}">
                            ${book.status}
                        </span>
                    </td>
                    <td style="color: var(--muted); font-size: 0.85rem;">${date}</td>
                    <td style="text-align: right;">
                        <div style="display: flex; gap: 0.5rem; justify-content: flex-end;">
                            <a href="/reader/read.html?id=${book.id}" target="_blank" class="btn btn-outline" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;">View</a>
                            <button onclick="deletePublication(${book.id}, '${book.title}')" class="btn btn-danger" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;">Delete</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // 3. Search Functionality
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = allPublications.filter(b => 
            b.title.toLowerCase().includes(term) || 
            (b.author && b.author.toLowerCase().includes(term))
        );
        renderTable(filtered);
    });

    // 4. Delete Publication
    window.deletePublication = async (id, title) => {
        if (!confirm(`WARNING: Are you sure you want to permanently delete "${title}"? This cannot be undone.`)) return;
        
        try {
            const res = await fetch(`/api/admin/publications/${id}`, { 
                method: 'DELETE',
                headers: authHeaders 
            });
            if (res.ok) {
                allPublications = allPublications.filter(b => b.id !== id);
                renderTable(allPublications);
            } else {
                alert('Failed to delete publication.');
            }
        } catch (err) { console.error(err); }
    };

    // Initial Load
    loadPublications();
});
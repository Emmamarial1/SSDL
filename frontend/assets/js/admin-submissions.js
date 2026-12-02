document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('ssdl_token');
    if (!token) {
        window.location.href = '/auth/login.html';
        return;
    }

    const adminTableBody = document.getElementById('adminGrid');
    const pendingCount = document.getElementById('pendingCount');

    async function loadQueue() {
        try {
            const res = await fetch('/api/admin/pending', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
            const data = await res.json();
            
            pendingCount.textContent = data.length;

            if (!data.length) {
                adminTableBody.innerHTML = `
                    <tr>
                        <td colspan="5">
                            <div class="empty-state" style="border: none; background: transparent; text-align: center; padding: 4rem 2rem;">
                                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--green)" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                                <h3>Queue is Clear!</h3>
                                <p>There are no pending publications to review right now.</p>
                            </div>
                        </td>
                    </tr>
                `;
                return;
            }

            adminTableBody.innerHTML = data.map(book => {
                const safeTitle = book.title || 'Untitled';
                const date = new Date(book.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                
                const previewBtn = book.file_path 
                    ? `<a href="/uploads/${book.file_path}" target="_blank" class="btn btn-outline" style="padding: 0.4rem 0.8rem; font-size: 0.75rem;">Preview</a>`
                    : `<button disabled class="btn btn-outline" style="padding: 0.4rem 0.8rem; font-size: 0.75rem; opacity: 0.5;">No File</button>`;

                return `
                <tr>
                    <td>
                        <div style="font-weight: 700; color: var(--navy); font-size: 0.95rem; margin-bottom: 0.2rem;">${safeTitle}</div>
                        <div style="font-size: 0.75rem; color: var(--muted); display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden;">
                            ${book.description || 'No description provided.'}
                        </div>
                    </td>
                    <td>
                        <div style="font-size: 0.85rem; color: var(--navy); font-weight: 500;">${book.author || '—'}</div>
                    </td>
                    <td>
                        <div style="font-size: 0.85rem; color: var(--muted);">${book.contributor_name || '—'}</div>
                        <div style="font-size: 0.65rem; color: var(--green); font-weight: 700; text-transform: uppercase; margin-top: 0.2rem;">Contributor</div>
                    </td>
                    <td style="color: var(--muted); font-size: 0.85rem;">${date}</td>
                    <td style="text-align: right;">
                        <div style="display: flex; gap: 0.4rem; justify-content: flex-end;">
                            ${previewBtn}
                            <button onclick="updateStatus(${book.id}, 'rejected')" class="btn btn-danger" style="padding: 0.4rem 0.6rem; font-size: 0.75rem;">Reject</button>
                            <button onclick="updateStatus(${book.id}, 'approved')" class="btn" style="padding: 0.4rem 0.8rem; font-size: 0.75rem; background: var(--green); color: white; font-weight: 600;">Approve</button>
                        </div>
                    </td>
                </tr>
                `;
            }).join('');

        } catch (err) {
            console.error("Fetch Error:", err);
            adminTableBody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: #dc3545; padding: 2rem;">Error loading queue: ${err.message}</td></tr>`;
        }
    }

    window.updateStatus = async (id, status) => {
        const actionText = status === 'approved' ? 'Approve' : 'Reject';
        if (!confirm(`Are you sure you want to ${actionText} this publication?`)) return;

        try {
            const res = await fetch(`/api/admin/publications/${id}/status`, {
                method: 'PUT',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` 
                },
                body: JSON.stringify({ status })
            });

            if (res.ok) {
                loadQueue(); 
            } else {
                const data = await res.json();
                alert(`Failed: ${data.message || 'Unknown error'}`);
            }
        } catch (err) {
            console.error(err);
            alert('Network error.');
        }
    };

    loadQueue();
});
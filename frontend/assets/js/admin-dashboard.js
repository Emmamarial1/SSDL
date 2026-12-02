document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('ssdl_token');
    const userStr = localStorage.getItem('ssdl_user');

    if (!token || !userStr) {
        window.location.href = '/auth/login.html';
        return;
    }

    const user = JSON.parse(userStr);
    
    // --- 1. Populate User Data ---
    const firstName = user.name.split(' ')[0];
    const initials = user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

    document.getElementById('welcomeName').textContent = `Welcome back, ${firstName}.`;
    document.getElementById('userAvatar').textContent = initials;
    document.getElementById('profileDisplayName').textContent = user.name;
    document.getElementById('profileRoleBadge').textContent = user.role;
    
    // Account Settings Tab
    document.getElementById('profileName').value = user.name;
    document.getElementById('profileEmail').value = user.email;
    document.getElementById('profileRole').value = user.role;

    // --- 2. Premium Tab Switching Logic ---
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Reset all buttons to inactive
            tabBtns.forEach(b => {
                b.classList.remove('active');
                b.style.background = 'transparent';
                b.style.color = 'var(--muted)';
                b.style.boxShadow = 'none';
            });
            
            // Hide all panes
            tabPanes.forEach(p => p.style.display = 'none');
            
            // Activate clicked button
            btn.classList.add('active');
            btn.style.background = 'var(--white)';
            btn.style.color = 'var(--navy)';
            btn.style.boxShadow = '0 4px 10px rgba(0,0,0,0.08)';
            
            // Show target pane
            const targetPane = document.getElementById(btn.dataset.target);
            targetPane.style.display = 'block';
            targetPane.style.animation = 'fadeIn 0.4s ease';
        });
    });

    // --- 3. Fetch My Uploads (Strictly filtered by user ID) ---
    const uploadsGrid = document.getElementById('uploadsGrid');
    
    // We pass the logged-in user's ID to the backend
    fetch(`/api/dashboard/publications?userId=${user.id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
    })
        .then(res => res.json())
        .then(data => {
            if (!data.length) {
                uploadsGrid.innerHTML = `
                    <div style="grid-column: 1/-1; text-align: center; padding: 4rem 2rem; background: white; border: 2px dashed var(--border); border-radius: 12px;">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" stroke-width="1.5" style="margin-bottom: 1rem;"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                        <h3 style="font-family: var(--font-body); color: var(--navy); font-size: 1.1rem; margin-bottom: 0.5rem;">No publications yet</h3>
                        <p style="color: var(--muted); font-size: 0.9rem; margin-bottom: 1.5rem;">You haven't uploaded any research or literature to the archive.</p>
                        <a href="/contributor/upload.html" class="btn" style="padding: 0.6rem 1.5rem;">Upload Your First Document</a>
                    </div>
                `;
                return;
            }
            uploadsGrid.innerHTML = data.map(book => {
                let statusColor = book.status === 'approved' ? 'var(--green)' : (book.status === 'pending' ? '#f0ad4e' : '#dc3545');
                return `
                <article class="compact-card">
                    <div class="compact-cover" style="height: 140px; background: #2c3e50;">
                        <span class="compact-badge" style="background: ${statusColor};">${book.status.toUpperCase()}</span>
                        <div class="placeholder-letter" style="color: rgba(255,255,255,0.2);">${book.title.charAt(0).toUpperCase()}</div>
                    </div>
                    <div class="compact-details">
                        <h3 style="font-size: 0.95rem; margin-bottom: 0.2rem; -webkit-line-clamp: 2; display: -webkit-box; -webkit-box-orient: vertical; overflow: hidden;">${book.title}</h3>
                        <p style="margin-bottom: 0.8rem; font-size: 0.75rem; color: var(--muted);">Uploaded: ${new Date(book.created_at).toLocaleDateString()}</p>
                        <a href="/reader/read.html?id=${book.id}" class="btn" style="width: 100%; font-size: 0.75rem; margin-top: auto;">Read Document</a>
                    </div>
                </article>
                `;
            }).join('');
        })
        .catch(err => console.error(err));

    // --- 4. Fetch My Favorites ---
    const favoritesGrid = document.getElementById('favoritesGrid');
    fetch(`/api/dashboard/favorites?userId=${user.id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
    })
        .then(res => res.json())
        .then(data => {
            if (!data.length) {
                favoritesGrid.innerHTML = `
                    <div style="grid-column: 1/-1; text-align: center; padding: 4rem 2rem; background: white; border: 2px dashed var(--border); border-radius: 12px;">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--gold)" stroke-width="1.5" style="margin-bottom: 1rem;"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
                        <h3 style="font-family: var(--font-body); color: var(--navy); font-size: 1.1rem; margin-bottom: 0.5rem;">No saved favorites</h3>
                        <p style="color: var(--muted); font-size: 0.9rem; margin-bottom: 1.5rem;">Browse the library and click "Save" to build your personal collection.</p>
                        <a href="/library.html" class="btn" style="padding: 0.6rem 1.5rem;">Explore the Library</a>
                    </div>
                `;
                return;
            }
            favoritesGrid.innerHTML = data.map(book => `
                <article class="compact-card">
                    <div class="compact-cover" style="height: 140px; background: #2c3e50;">
                        <span class="compact-badge">PDF</span>
                        <div class="placeholder-letter" style="color: rgba(255,255,255,0.2);">${book.title.charAt(0).toUpperCase()}</div>
                    </div>
                    <div class="compact-details">
                        <h3 style="font-size: 0.95rem; margin-bottom: 0.2rem; -webkit-line-clamp: 2; display: -webkit-box; -webkit-box-orient: vertical; overflow: hidden;">${book.title}</h3>
                        <p style="margin-bottom: 0.8rem; font-size: 0.75rem; color: var(--muted);">${book.description ? book.description.substring(0, 40) + '...' : 'No description'}</p>
                        <a href="/reader/read.html?id=${book.id}" class="btn" style="width: 100%; font-size: 0.75rem; margin-top: auto;">Read Document</a>
                    </div>
                </article>
            `).join('');
        })
        .catch(err => console.error(err));
});